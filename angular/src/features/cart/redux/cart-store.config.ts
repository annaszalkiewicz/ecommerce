import { Injector } from '@angular/core';
import { Store, provideStore } from '@ngrx/store';
import { Actions } from '@ngrx/effects';
import { merge, type Subscription } from 'rxjs';
import type { CartItem } from '@/types';
import { reset, setCartItems } from './cart.actions';
import { CartEffects } from './cart.effects';
import type { CartReducerState } from './cart.reducer';
import { cartReducer } from './cart.reducer';
import { cartPersistenceStorage } from './cart.persistence';

const PERSIST_KEY = 'persist:cart';

export interface CartRootState {
    cart: CartReducerState;
}

interface PersistedCartSlice {
    cartItems?: CartItem[];
}

export interface CartPersistor {
    /** Waits for the most recently scheduled persistence write to settle. */
    flush: () => Promise<void>;
    /** Reads persisted cart items from storage and hydrates the store with them. */
    rehydrate: () => Promise<void>;
}

export interface CartStore {
    store: Store<CartRootState>;
    persistor: CartPersistor;
    resetReduxCartStore: () => void;
}

/**
 * Creates an isolated NgRx store for the cart feature, wired up with the
 * `CartEffects` (async add/remove-to-cart handling) and a persistence
 * adapter that mirrors the `cartItems` whitelist behavior of the React
 * `redux-persist` backend, without requiring a running Angular application.
 */
export const createCartStore = (): CartStore => {
    const injector = Injector.create({
        // `provideStore` returns `EnvironmentProviders`, an opaque type whose
        // public typings only declare compatibility with `createEnvironmentInjector`
        // and app bootstrap APIs. It resolves correctly through `Injector.create`
        // at runtime too, so it is nested in its own array (an accepted `any[]`
        // provider shape) to satisfy the type checker without an `any` cast.
        providers: [[provideStore({ cart: cartReducer })], Actions, CartEffects],
    });

    const store = injector.get(Store) as Store<CartRootState>;
    const cartEffects = injector.get(CartEffects);

    const effectsSubscription: Subscription = merge(
        cartEffects.addToCart$,
        cartEffects.removeFromCart$
    ).subscribe((action) => store.dispatch(action));

    let latestWrite: Promise<void> = Promise.resolve();

    const persistenceSubscription: Subscription = store
        .select('cart')
        .subscribe((cartState) => {
            latestWrite = cartPersistenceStorage.setItem(
                PERSIST_KEY,
                JSON.stringify({ cartItems: cartState.cartItems })
            );
        });

    void effectsSubscription;
    void persistenceSubscription;

    const persistor: CartPersistor = {
        flush: async () => {
            await latestWrite;
        },
        rehydrate: async () => {
            const stored = await cartPersistenceStorage.getItem(PERSIST_KEY);
            const parsed = stored ? (JSON.parse(stored) as PersistedCartSlice) : undefined;

            store.dispatch(setCartItems({ cartItems: parsed?.cartItems ?? [] }));
        },
    };

    const resetReduxCartStore = (): void => {
        store.dispatch(reset());
    };

    return { store, persistor, resetReduxCartStore };
};
