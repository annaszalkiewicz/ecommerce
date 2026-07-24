import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import * as helpers from '@/data/helpers';
import type { CartItem } from '@/types';
import { CartStoreService } from '../store/cart-store.service';

vi.mock('@/data/helpers', () => ({
    addToCart: vi.fn(),
    removeFromCart: vi.fn(),
    fetchProductsList: vi.fn(),
}));

const mockedAddToCart = vi.mocked(helpers.addToCart);

describe('CartStoreService', () => {
    let service: CartStoreService;

    beforeEach(() => {
        TestBed.configureTestingModule({ providers: [CartStoreService] });
        service = TestBed.inject(CartStoreService);
        service.reset();
        vi.clearAllMocks();
    });

    it('starts in the idle state with an empty cart', () => {
        expect(service.cartStatus()).toBe('idle');
        expect(service.cartItems()).toEqual([]);
        expect(service.error()).toBeUndefined();
    });

    it('transitions to pending and optimistically adds the item on addToCart', () => {
        mockedAddToCart.mockReturnValue(new Promise<CartItem[]>(() => {}));

        void service.addToCart(1);

        expect(service.cartStatus()).toBe('pending');
        expect(service.cartItems()).toEqual([{ productId: 1, quantity: 1 }]);
        expect(service.error()).toBeUndefined();
    });

    it('optimistically increments the quantity for an existing product', () => {
        service.setCartItems([{ productId: 1, quantity: 1 }]);
        mockedAddToCart.mockReturnValue(new Promise<CartItem[]>(() => {}));

        void service.addToCart(1);

        expect(service.cartStatus()).toBe('pending');
        expect(service.cartItems()).toEqual([{ productId: 1, quantity: 2 }]);
    });

    it('retains the item and stays pending on a resolved request', async () => {
        vi.useFakeTimers();
        mockedAddToCart.mockResolvedValue([{ productId: 1, quantity: 1 }]);

        await service.addToCart(1);

        expect(service.cartStatus()).toBe('pending');
        expect(service.cartItems()).toEqual([{ productId: 1, quantity: 1 }]);
        expect(service.error()).toBeUndefined();
        vi.useRealTimers();
    });

    it('rolls back the cart and sets the error on a rejected request', async () => {
        vi.useFakeTimers();
        const previousItems: CartItem[] = [{ productId: 2, quantity: 1 }];
        service.setCartItems(previousItems);
        const failure = new Error('Failed to add the product to your cart.');
        mockedAddToCart.mockRejectedValue(failure);

        await service.addToCart(1);

        expect(service.cartStatus()).toBe('pending');
        expect(service.cartItems()).toEqual(previousItems);
        expect(service.error()).toBe(failure);
        vi.useRealTimers();
    });

    it('resets back to idle after the status reset delay', async () => {
        vi.useFakeTimers();
        mockedAddToCart.mockResolvedValue([{ productId: 1, quantity: 1 }]);

        await service.addToCart(1);

        expect(service.cartStatus()).toBe('pending');

        vi.advanceTimersByTime(10000);

        expect(service.cartStatus()).toBe('idle');
        expect(service.error()).toBeUndefined();
        vi.useRealTimers();
    });
});
