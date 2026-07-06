import { useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import type { CartActions, CartItem, CartStatus } from '@/types';
import { addToCart, removeFromCart } from './cart.slice';
import type { AppDispatch, RootState } from './cart.store';

export const useAppDispatch = () => useDispatch<AppDispatch>();

export const useReduxCartItems = (): CartItem[] =>
    useSelector((state: RootState) => state.cart.cartItems);

export const useReduxCartStatus = (): CartStatus =>
    useSelector((state: RootState) => state.cart.cartStatus);

export const useReduxCartError = (): Error | undefined =>
    useSelector((state: RootState) => state.cart.error);

export const useReduxCartActions = (): CartActions => {
    const dispatch = useAppDispatch();

    return useMemo(
        () => ({
            addToCart: async (productId: number) => {
                await dispatch(addToCart(productId));
            },
            removeFromCart: async (productId: number) => {
                await dispatch(removeFromCart(productId));
            },
        }),
        [dispatch]
    );
};
