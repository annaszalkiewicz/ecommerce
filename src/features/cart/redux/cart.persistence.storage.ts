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
            const parsed = JSON.parse(value) as PersistedCartSlice;
            const cartItems = Array.isArray(parsed.cartItems) ? parsed.cartItems : [];

            saveCartItems(cartItems);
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
