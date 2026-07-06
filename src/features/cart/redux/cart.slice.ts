import { createAsyncThunk, createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { addToCart as addToCartApi } from '@/data/helpers';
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

const applyOptimisticAdd = (cartItems: CartItem[], productId: number): CartItem[] => {
    const existing = cartItems.find((item) => item.productId === productId);

    return existing
        ? cartItems.map((item) =>
              item.productId === productId ? { ...item, quantity: item.quantity + 1 } : item
          )
        : [...cartItems, { productId, quantity: 1 }];
};

export const addToCart = createAsyncThunk<void, number>(
    'cart/addToCart',
    async (productId, { dispatch }) => {
        try {
            await addToCartApi(productId);
        } finally {
            setTimeout(() => dispatch(resetCartStatus()), STATUS_RESET_DELAY);
        }
    }
);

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
    extraReducers: (builder) => {
        builder.addCase(addToCart.pending, (state, action) => {
            state.previousCartItems = state.cartItems;
            state.cartItems = applyOptimisticAdd(state.cartItems, action.meta.arg);
            state.cartStatus = 'pending';
            state.error = undefined;
        });
    },
});

export const { reset, setCartItems, resetCartStatus } = cartSlice.actions;
export const cartReducer = cartSlice.reducer;
