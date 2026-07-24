import { signal, type Signal } from '@angular/core';
import type { CartItem, CartStatus } from '@/types';
import { CartFacade } from '../cart.facade';
import {
    addToCart as addToCartAction,
    removeFromCart as removeFromCartAction,
} from './cart.actions';
import { createCartStore } from './cart-store.config';

/**
 * Adapts the isolated NgRx cart store (`createCartStore()`) to the
 * `CartFacade` API: selects `cartItems`/`cartStatus`/`error` from the
 * store into signals, and dispatches actions for `addToCart`/
 * `removeFromCart`. Rehydrates persisted cart items on construction, to
 * match the synchronous localStorage hydration performed by the
 * `'store'`/`'machine'` backends.
 */
export class CartReduxFacade extends CartFacade {
    private readonly cartStore = createCartStore();

    private readonly cartItemsSignal = signal<CartItem[]>([]);
    private readonly cartStatusSignal = signal<CartStatus>('idle');
    private readonly cartErrorSignal = signal<Error | undefined>(undefined);

    readonly cartItems: Signal<CartItem[]> = this.cartItemsSignal;
    readonly cartStatus: Signal<CartStatus> = this.cartStatusSignal;
    readonly cartError: Signal<Error | undefined> = this.cartErrorSignal;

    constructor() {
        super();

        this.cartStore.store.select('cart').subscribe((cartState) => {
            this.cartItemsSignal.set(cartState.cartItems);
            this.cartStatusSignal.set(cartState.cartStatus);
            this.cartErrorSignal.set(cartState.error);
        });

        void this.cartStore.persistor.rehydrate();
    }

    addToCart(productId: number): void {
        this.cartStore.store.dispatch(addToCartAction({ productId }));
    }

    removeFromCart(productId: number): void {
        this.cartStore.store.dispatch(removeFromCartAction({ productId }));
    }
}
