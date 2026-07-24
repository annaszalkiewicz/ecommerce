import '@/i18n';
import { render } from '@testing-library/react';
import { vi } from 'vitest';
import type { CartBackend } from '@/features/cart/cart.config';
import type { CartItem } from '@/types';
import { saveCartItems } from '@/features/cart/machine/cart.persistence';

export const renderApp = async () => {
    const { App } = await import('@/App/App');

    return render(<App />);
};

export const resetStores = async () => {
    const { useProductsStore } = await import('@/features/productsList/store/productsList.store');
    const { useCartStore } = await import('@/features/cart/store/cart.store');

    useProductsStore.setState({
        productsList: [],
        isLoading: false,
        error: undefined,
    });
    useCartStore.setState({
        cartStatus: 'idle',
        cartItems: [],
        error: undefined,
    });

    if (import.meta.env.VITE_CART_BACKEND === 'redux') {
        const { resetReduxCartStore, persistor } = await import('@/features/cart/redux/cart.store');
        resetReduxCartStore();
        await persistor.flush();
    }
};

export const setupIntegrationTest = async ({
    cartBackend = 'store',
}: { cartBackend?: CartBackend } = {}) => {
    vi.stubEnv('VITE_CART_BACKEND', cartBackend);
    vi.resetModules();
    await resetStores();
};

export const seedCartWithItem = async (
    quantity: number,
    productId: number,
    backend: CartBackend
) => {
    const cartItems = [{ productId, quantity }];

    saveCartItems(cartItems);

    if (backend === 'redux') {
        const { store } = await import('@/features/cart/redux/cart.store');
        const { setCartItems } = await import('@/features/cart/redux/cart.slice');
        store.dispatch(setCartItems(cartItems));
    } else if (backend === 'store') {
        const { useCartStore } = await import('@/features/cart/store/cart.store');
        useCartStore.setState({ cartItems, cartStatus: 'idle', error: undefined });
    }
};

const CART_STORAGE_KEY = 'cart-storage';

export const seedLocalStorageCart = (cartItems: CartItem[]) => {
    saveCartItems(cartItems);
};

export const corruptLocalStorageCart = () => {
    localStorage.setItem(CART_STORAGE_KEY, 'not-json{{{');
};
