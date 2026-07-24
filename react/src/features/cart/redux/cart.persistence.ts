import type { Storage } from 'redux-persist';
import { loadCartItems, saveCartItems } from '@/features/cart/machine/cart.persistence';
import type { CartItem } from '@/types';

const STORAGE_KEY = 'cart-storage';

interface PersistedCartSlice {
    cartItems?: CartItem[];
}

export const cartPersistenceStorage: Storage = {
    getItem: async () => {
        const cartItems = loadCartItems();

        if (cartItems.length === 0 && localStorage.getItem(STORAGE_KEY) === null) {
            return null;
        }

        return JSON.stringify({ cartItems });
    },

    setItem: async (_key, value) => {
        try {
            const parsed = (
                typeof value === 'string' ? JSON.parse(value) : value
            ) as PersistedCartSlice;
            let cartItems = parsed.cartItems;

            if (typeof cartItems === 'string') {
                cartItems = JSON.parse(cartItems);
            }

            saveCartItems(Array.isArray(cartItems) ? cartItems : []);
        } catch {
            // Ignore malformed payloads.
        }
    },

    removeItem: async () => {
        if (typeof localStorage !== 'undefined') {
            localStorage.removeItem(STORAGE_KEY);
        }
    },
};
