import { effect, Injectable, signal } from '@angular/core';
import { addToCart, removeFromCart } from '@/data/helpers';
import { loadCartItems, saveCartItems } from '../machine/cart.persistence';
import type { CartItem, CartStatus } from '@/types';

const STATUS_RESET_DELAY = 10000;

@Injectable({ providedIn: 'root' })
export class CartStoreService {
    readonly cartItems = signal<CartItem[]>(loadCartItems());
    readonly cartStatus = signal<CartStatus>('idle');
    readonly error = signal<Error | undefined>(undefined);

    constructor() {
        effect(() => saveCartItems(this.cartItems()));
    }

    setCartItems(cartItems: CartItem[]): void {
        this.cartItems.set(cartItems);
    }

    reset(): void {
        this.cartItems.set([]);
        this.cartStatus.set('idle');
        this.error.set(undefined);
    }

    async addToCart(productId: number): Promise<void> {
        const previousCartItems = this.cartItems();
        const existing = previousCartItems.find((item) => item.productId === productId);
        const cartItems = existing
            ? previousCartItems.map((item) =>
                  item.productId === productId
                      ? { ...item, quantity: item.quantity + 1 }
                      : item
              )
            : [...previousCartItems, { productId, quantity: 1 }];

        this.cartItems.set(cartItems);
        this.cartStatus.set('pending');
        this.error.set(undefined);

        try {
            await addToCart(productId);
        } catch (error) {
            this.cartItems.set(previousCartItems);
            this.error.set(
                error instanceof Error
                    ? error
                    : new Error('Failed to add the product to your cart.')
            );
        } finally {
            this.scheduleStatusReset();
        }
    }

    async removeFromCart(productId: number): Promise<void> {
        const previousCartItems = this.cartItems();
        const cartItems = previousCartItems.filter((item) => item.productId !== productId);

        this.cartItems.set(cartItems);
        this.cartStatus.set('pending');
        this.error.set(undefined);

        try {
            await removeFromCart(productId);
        } catch (error) {
            this.cartItems.set(previousCartItems);
            this.error.set(
                error instanceof Error
                    ? error
                    : new Error('Failed to remove the product from your cart.')
            );
        } finally {
            this.scheduleStatusReset();
        }
    }

    private scheduleStatusReset(): void {
        setTimeout(() => {
            this.cartStatus.set('idle');
            this.error.set(undefined);
        }, STATUS_RESET_DELAY);
    }
}
