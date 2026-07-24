import { createReducer, on } from '@ngrx/store';
import type { CartItem, CartState } from '@/types';
import {
    addToCart,
    addToCartFailure,
    removeFromCart,
    removeFromCartFailure,
    reset,
    resetCartStatus,
    setCartItems,
} from './cart.actions';

export interface CartReducerState extends CartState {
    previousCartItems: CartItem[];
}

export const initialCartState: CartReducerState = {
    cartStatus: 'idle',
    cartItems: [],
    error: undefined,
    previousCartItems: [],
};

const applyOptimisticAdd = (cartItems: CartItem[], productId: number): CartItem[] => {
    const existing = cartItems.find((item) => item.productId === productId);

    return existing
        ? cartItems.map((item) =>
              item.productId === productId ? { ...item, quantity: item.quantity + 1 } : item
          )
        : [...cartItems, { productId, quantity: 1 }];
};

export const cartReducer = createReducer(
    initialCartState,
    on(reset, (): CartReducerState => initialCartState),
    on(setCartItems, (state, { cartItems }): CartReducerState => ({
        ...state,
        cartItems,
        cartStatus: 'idle',
        error: undefined,
        previousCartItems: [],
    })),
    on(resetCartStatus, (state): CartReducerState => ({
        ...state,
        cartStatus: 'idle',
        error: undefined,
    })),
    on(addToCart, (state, { productId }): CartReducerState => ({
        ...state,
        previousCartItems: state.cartItems,
        cartItems: applyOptimisticAdd(state.cartItems, productId),
        cartStatus: 'pending',
        error: undefined,
    })),
    on(addToCartFailure, (state, { error }): CartReducerState => ({
        ...state,
        cartItems: state.previousCartItems,
        error,
    })),
    on(removeFromCart, (state, { productId }): CartReducerState => ({
        ...state,
        previousCartItems: state.cartItems,
        cartItems: state.cartItems.filter((item) => item.productId !== productId),
        cartStatus: 'pending',
        error: undefined,
    })),
    on(removeFromCartFailure, (state, { error }): CartReducerState => ({
        ...state,
        cartItems: state.previousCartItems,
        error,
    }))
);
