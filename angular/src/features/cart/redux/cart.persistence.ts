import { loadCartItems, saveCartItems } from '@/features/cart/machine/cart.persistence';
import type { CartItem } from '@/types';

const STORAGE_KEY = 'cart-storage';

interface PersistedCartSlice {
    cartItems?: CartItem[];
}

/**
 * Storage adapter used by the NgRx cart backend to persist `cartItems` to
 * localStorage. Mirrors the shape/behavior of the `redux-persist` storage
 * adapter used by the React backend (`getItem`/`setItem`/`removeItem`
 * keyed by a `persist:cart` style key), but reads/writes through the shared
 * Zustand-format `cart-storage` key so cart contents stay continuous across
 * backends.
 */
export interface CartPersistenceStorage {
    getItem: (key: string) => Promise<string | null>;
    setItem: (key: string, value: string) => Promise<void>;
    removeItem: (key: string) => Promise<void>;
}

export const cartPersistenceStorage: CartPersistenceStorage = {
    getItem: async () => {
        const cartItems = loadCartItems();

        if (cartItems.length === 0 && localStorage.getItem(STORAGE_KEY) === null) {
            return null;
        }

        return JSON.stringify({ cartItems });
    },

    setItem: async (_key: string, value: string) => {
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
