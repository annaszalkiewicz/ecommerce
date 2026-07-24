import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { CartItem } from '@/types';
import { saveCartItems } from '@/features/cart/machine/cart.persistence';
import {
    addToCart,
    addToCartFailure,
    reset,
    setCartItems,
} from '@/features/cart/redux/cart.actions';
import { cartReducer, initialCartState } from '@/features/cart/redux/cart.reducer';
import { createCartStore } from '@/features/cart/redux/cart-store.config';
import * as helpers from '@/data/helpers';

const STORAGE_KEY = 'cart-storage';

vi.mock('@/data/helpers', () => ({
    addToCart: vi.fn(),
    removeFromCart: vi.fn(),
    fetchProductsList: vi.fn(),
}));

const mockedAddToCart = vi.mocked(helpers.addToCart);

describe('cart redux (NgRx)', () => {
    beforeEach(() => {
        localStorage.clear();
        mockedAddToCart.mockReset();
    });

    it('starts in the idle state with an empty cart', () => {
        const state = cartReducer(undefined, { type: '@@INIT' });

        expect(state.cartStatus).toBe('idle');
        expect(state.cartItems).toEqual([]);
        expect(state.error).toBeUndefined();
        expect(state.previousCartItems).toEqual([]);
    });

    it('reset restores initial state', () => {
        const item: CartItem = { productId: 1, quantity: 1 };
        const dirty = cartReducer(initialCartState, setCartItems({ cartItems: [item] }));
        const state = cartReducer(dirty, reset());

        expect(state.cartItems).toEqual([]);
        expect(state.cartStatus).toBe('idle');
    });

    it('optimistically adds a new item on addToCart', () => {
        const state = cartReducer(initialCartState, addToCart({ productId: 1 }));

        expect(state.cartStatus).toBe('pending');
        expect(state.cartItems).toEqual([{ productId: 1, quantity: 1 }]);
        expect(state.previousCartItems).toEqual([]);
        expect(state.error).toBeUndefined();
    });

    it('increments quantity for an existing product on addToCart', () => {
        const seeded = cartReducer(
            initialCartState,
            setCartItems({ cartItems: [{ productId: 1, quantity: 1 }] })
        );
        const state = cartReducer(seeded, addToCart({ productId: 1 }));

        expect(state.cartStatus).toBe('pending');
        expect(state.cartItems).toEqual([{ productId: 1, quantity: 2 }]);
        expect(state.previousCartItems).toEqual([{ productId: 1, quantity: 1 }]);
    });

    it('rolls back the cart and sets the error on addToCartFailure', () => {
        const previousItems: CartItem[] = [{ productId: 2, quantity: 1 }];
        const seeded = cartReducer(initialCartState, setCartItems({ cartItems: previousItems }));
        const afterPending = cartReducer(seeded, addToCart({ productId: 1 }));
        const failure = new Error('Failed to add the product to your cart.');

        const state = cartReducer(
            afterPending,
            addToCartFailure({ productId: 1, error: failure })
        );

        expect(state.cartStatus).toBe('pending');
        expect(state.cartItems).toEqual(previousItems);
        expect(state.error).toEqual(failure);
    });

    it('retains the item and stays pending on a resolved addToCart', async () => {
        vi.useFakeTimers();
        mockedAddToCart.mockResolvedValue([{ productId: 1, quantity: 1 }]);
        const { store } = createCartStore();

        store.dispatch(addToCart({ productId: 1 }));
        await vi.advanceTimersByTimeAsync(0);

        let state = initialCartState;
        store.select('cart').subscribe((s) => (state = s));

        expect(state.cartStatus).toBe('pending');
        expect(state.cartItems).toEqual([{ productId: 1, quantity: 1 }]);
        expect(state.error).toBeUndefined();

        vi.useRealTimers();
    });

    it('resets back to idle after the status reset delay', async () => {
        vi.useFakeTimers();
        mockedAddToCart.mockResolvedValue([{ productId: 1, quantity: 1 }]);
        const { store } = createCartStore();

        store.dispatch(addToCart({ productId: 1 }));
        await vi.advanceTimersByTimeAsync(0);

        let state = initialCartState;
        const subscription = store.select('cart').subscribe((s) => (state = s));

        expect(state.cartStatus).toBe('pending');

        await vi.advanceTimersByTimeAsync(10000);

        expect(state.cartStatus).toBe('idle');
        expect(state.error).toBeUndefined();

        subscription.unsubscribe();
        vi.useRealTimers();
    });

    it('hydrates cartItems from persisted storage on rehydration', async () => {
        const { store, persistor } = createCartStore();
        const persisted: CartItem[] = [{ productId: 7, quantity: 3 }];
        saveCartItems(persisted);

        await persistor.rehydrate();

        let state = initialCartState;
        store.select('cart').subscribe((s) => (state = s));

        expect(state.cartItems).toEqual(persisted);
    });

    it('persists optimistic cart to localStorage on addToCart', async () => {
        mockedAddToCart.mockReturnValue(new Promise<CartItem[]>(() => {}));
        const { store, persistor } = createCartStore();

        store.dispatch(addToCart({ productId: 1 }));
        await persistor.flush();

        const stored = JSON.parse(localStorage.getItem(STORAGE_KEY)!);

        expect(stored.state.cartItems).toEqual([{ productId: 1, quantity: 1 }]);
    });
});
