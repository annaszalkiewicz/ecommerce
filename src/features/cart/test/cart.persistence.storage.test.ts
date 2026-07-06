import { beforeEach, describe, expect, it } from 'vitest';
import { loadCartItems, saveCartItems } from '@/features/cart/machine/cart.persistence';
import { cartPersistenceStorage } from '@/features/cart/redux/cart.persistence.storage';

const STORAGE_KEY = 'cart-storage';

describe('cartPersistenceStorage', () => {
    beforeEach(() => {
        localStorage.clear();
    });

    it('getItem returns null when localStorage is empty', async () => {
        const result = await cartPersistenceStorage.getItem('persist:cart');

        expect(result).toBeNull();
    });

    it('getItem reads Zustand-format storage and returns redux-persist payload', async () => {
        const cartItems = [{ productId: 3, quantity: 2 }];
        saveCartItems(cartItems);

        const result = await cartPersistenceStorage.getItem('persist:cart');

        expect(JSON.parse(result!)).toEqual({ cartItems });
    });

    it('setItem writes Zustand-format storage from redux-persist payload', async () => {
        const cartItems = [{ productId: 5, quantity: 1 }];
        const payload = JSON.stringify({ cartItems, _persist: { version: -1, rehydrated: true } });

        await cartPersistenceStorage.setItem('persist:cart', payload);

        expect(loadCartItems()).toEqual(cartItems);
        const raw = JSON.parse(localStorage.getItem(STORAGE_KEY)!);
        expect(raw).toEqual({ state: { cartItems }, version: 0 });
    });

    it('removeItem clears cart-storage from localStorage', async () => {
        saveCartItems([{ productId: 1, quantity: 1 }]);

        await cartPersistenceStorage.removeItem('persist:cart');

        expect(localStorage.getItem(STORAGE_KEY)).toBeNull();
    });
});
