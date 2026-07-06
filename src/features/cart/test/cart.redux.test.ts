import { configureStore } from '@reduxjs/toolkit';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { CartItem } from '@/types';
import { addToCart, cartReducer, reset, setCartItems } from '@/features/cart/redux/cart.slice';
import * as helpers from '@/data/helpers';

vi.mock('@/data/helpers', () => ({
    addToCart: vi.fn(),
    removeFromCart: vi.fn(),
    fetchProductsList: vi.fn(),
}));

const mockedAddToCart = vi.mocked(helpers.addToCart);

const createTestStore = () =>
    configureStore({
        reducer: { cart: cartReducer },
    });

const getInitialState = () => cartReducer(undefined, { type: '@@INIT' });

describe('cart redux slice', () => {
    beforeEach(() => {
        localStorage.clear();
        mockedAddToCart.mockReset();
    });

    it('starts in the idle state with an empty cart', () => {
        const state = getInitialState();

        expect(state.cartStatus).toBe('idle');
        expect(state.cartItems).toEqual([]);
        expect(state.error).toBeUndefined();
        expect(state.previousCartItems).toEqual([]);
    });

    it('reset restores initial state', () => {
        const item: CartItem = { productId: 1, quantity: 1 };
        const dirty = cartReducer(getInitialState(), setCartItems([item]));
        const state = cartReducer(dirty, reset());

        expect(state.cartItems).toEqual([]);
        expect(state.cartStatus).toBe('idle');
    });

    it('pending reducer optimistically adds a new item', () => {
        const state = cartReducer(getInitialState(), {
            type: addToCart.pending.type,
            meta: { arg: 1 },
        });

        expect(state.cartStatus).toBe('pending');
        expect(state.cartItems).toEqual([{ productId: 1, quantity: 1 }]);
        expect(state.previousCartItems).toEqual([]);
        expect(state.error).toBeUndefined();
    });

    it('pending reducer increments quantity for an existing product', () => {
        const seeded = cartReducer(
            getInitialState(),
            setCartItems([{ productId: 1, quantity: 1 }])
        );
        const state = cartReducer(seeded, {
            type: addToCart.pending.type,
            meta: { arg: 1 },
        });

        expect(state.cartStatus).toBe('pending');
        expect(state.cartItems).toEqual([{ productId: 1, quantity: 2 }]);
        expect(state.previousCartItems).toEqual([{ productId: 1, quantity: 1 }]);
    });

    it('rolls back the cart and sets the error on a rejected addToCart', () => {
        const previousItems: CartItem[] = [{ productId: 2, quantity: 1 }];
        const seeded = cartReducer(getInitialState(), setCartItems(previousItems));
        const afterPending = cartReducer(seeded, {
            type: addToCart.pending.type,
            meta: { arg: 1 },
        });
        const failure = new Error('Failed to add the product to your cart.');

        const state = cartReducer(afterPending, {
            type: addToCart.rejected.type,
            error: { message: failure.message },
            payload: failure,
        });

        expect(state.cartStatus).toBe('pending');
        expect(state.cartItems).toEqual(previousItems);
        expect(state.error).toEqual(failure);
    });

    it('retains the item and stays pending on a resolved addToCart', async () => {
        vi.useFakeTimers();
        mockedAddToCart.mockResolvedValue([{ productId: 1, quantity: 1 }]);
        const store = createTestStore();

        await store.dispatch(addToCart(1));

        const state = store.getState().cart;

        expect(state.cartStatus).toBe('pending');
        expect(state.cartItems).toEqual([{ productId: 1, quantity: 1 }]);
        expect(state.error).toBeUndefined();

        vi.useRealTimers();
    });

    it('resets back to idle after the status reset delay', async () => {
        vi.useFakeTimers();
        mockedAddToCart.mockResolvedValue([{ productId: 1, quantity: 1 }]);
        const store = createTestStore();

        await store.dispatch(addToCart(1));

        expect(store.getState().cart.cartStatus).toBe('pending');

        vi.advanceTimersByTime(10000);

        const state = store.getState().cart;

        expect(state.cartStatus).toBe('idle');
        expect(state.error).toBeUndefined();

        vi.useRealTimers();
    });
});
