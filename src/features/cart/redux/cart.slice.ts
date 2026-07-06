import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { CartItem, CartState } from '@/types';

export const STATUS_RESET_DELAY = 10000;

export interface CartSliceState extends CartState {
    previousCartItems: CartItem[];
}

const initialState: CartSliceState = {
    cartStatus: 'idle',
    cartItems: [],
    error: undefined,
    previousCartItems: [],
};

const cartSlice = createSlice({
    name: 'cart',
    initialState,
    reducers: {
        reset: () => initialState,
        setCartItems: (state, action: PayloadAction<CartItem[]>) => {
            state.cartItems = action.payload;
            state.cartStatus = 'idle';
            state.error = undefined;
            state.previousCartItems = [];
        },
        resetCartStatus: (state) => {
            state.cartStatus = 'idle';
            state.error = undefined;
        },
    },
});

export const { reset, setCartItems, resetCartStatus } = cartSlice.actions;
export const cartReducer = cartSlice.reducer;
