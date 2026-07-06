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
});
