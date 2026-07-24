import { Injectable, OnDestroy, signal } from '@angular/core';
import { createActor } from 'xstate';
import type { CartItem, CartStatus } from '@/types';
import { cartMachine } from './cart.machine';

/**
 * Wraps the `cartMachine` XState actor in an injectable service, exposing
 * the exact same signal-based interface as `CartStoreService`
 * (`cartItems`, `cartStatus`, `error`, `addToCart`, `removeFromCart`) so
 * both backends can be adapted to `CartFacade` by the same adapter.
 */
@Injectable({ providedIn: 'root' })
export class CartMachineService implements OnDestroy {
    private readonly actor = createActor(cartMachine);

    readonly cartItems = signal<CartItem[]>(this.actor.getSnapshot().context.cartItems);
    readonly cartStatus = signal<CartStatus>(this.actor.getSnapshot().context.cartStatus);
    readonly error = signal<Error | undefined>(this.actor.getSnapshot().context.error);

    private readonly subscription = this.actor.subscribe((snapshot) => {
        this.cartItems.set(snapshot.context.cartItems);
        this.cartStatus.set(snapshot.context.cartStatus);
        this.error.set(snapshot.context.error);
    });

    constructor() {
        this.actor.start();
    }

    addToCart(productId: number): void {
        this.actor.send({ type: 'addToCart', productId });
    }

    removeFromCart(productId: number): void {
        this.actor.send({ type: 'removeFromCart', productId });
    }

    ngOnDestroy(): void {
        this.subscription.unsubscribe();
        this.actor.stop();
    }
}
