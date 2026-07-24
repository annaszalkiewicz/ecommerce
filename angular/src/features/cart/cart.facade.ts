import type { Signal } from '@angular/core';
import type { CartItem, CartStatus } from '@/types';

/**
 * Unified cart API consumed by components, regardless of which backend
 * (`'store'`, `'machine'`, or `'redux'` — see `cart.config.ts`) is active.
 *
 * An abstract class (rather than a plain interface) is used so it can
 * double as an Angular DI token: `{ provide: CartFacade, useFactory: ... }`
 * in `app.config.ts`.
 */
export abstract class CartFacade {
    abstract readonly cartItems: Signal<CartItem[]>;
    abstract readonly cartStatus: Signal<CartStatus>;
    abstract readonly cartError: Signal<Error | undefined>;

    abstract addToCart(productId: number): void;
    abstract removeFromCart(productId: number): void;
}

/**
 * Shape shared by the Signals-based (`CartStoreService`) and XState-based
 * (`CartMachineService`) cart backends. Both expose identical `cartItems`
 * / `cartStatus` / `error` signals and `addToCart`/`removeFromCart`
 * methods, so a single adapter wraps either one to satisfy `CartFacade`.
 */
export interface CartBackendService {
    readonly cartItems: Signal<CartItem[]>;
    readonly cartStatus: Signal<CartStatus>;
    readonly error: Signal<Error | undefined>;
    addToCart(productId: number): void | Promise<void>;
    removeFromCart(productId: number): void | Promise<void>;
}

/** Adapts `CartStoreService` or `CartMachineService` to the `CartFacade` API. */
export class CartServiceFacade extends CartFacade {
    constructor(private readonly service: CartBackendService) {
        super();
    }

    get cartItems(): Signal<CartItem[]> {
        return this.service.cartItems;
    }

    get cartStatus(): Signal<CartStatus> {
        return this.service.cartStatus;
    }

    get cartError(): Signal<Error | undefined> {
        return this.service.error;
    }

    addToCart(productId: number): void {
        void this.service.addToCart(productId);
    }

    removeFromCart(productId: number): void {
        void this.service.removeFromCart(productId);
    }
}
