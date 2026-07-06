import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { CartItem } from '@/types';
import { cartReducer, reset, setCartItems } from '@/features/cart/redux/cart.slice';

vi.mock('@/data/helpers', () => ({
    addToCart: vi.fn(),
    removeFromCart: vi.fn(),
    fetchProductsList: vi.fn(),
}));

const getInitialState = () => cartReducer(undefined, { type: '@@INIT' });

describe('cart redux slice', () => {
    beforeEach(() => {
        localStorage.clear();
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
});
