import { createAction, props } from '@ngrx/store';
import type { CartItem } from '@/types';

export const reset = createAction('[Cart] Reset');

export const setCartItems = createAction(
    '[Cart] Set Cart Items',
    props<{ cartItems: CartItem[] }>()
);

export const resetCartStatus = createAction('[Cart] Reset Cart Status');

export const addToCart = createAction('[Cart] Add To Cart', props<{ productId: number }>());

export const addToCartSuccess = createAction(
    '[Cart] Add To Cart Success',
    props<{ productId: number }>()
);

export const addToCartFailure = createAction(
    '[Cart] Add To Cart Failure',
    props<{ productId: number; error: Error }>()
);

export const removeFromCart = createAction(
    '[Cart] Remove From Cart',
    props<{ productId: number }>()
);

export const removeFromCartSuccess = createAction(
    '[Cart] Remove From Cart Success',
    props<{ productId: number }>()
);

export const removeFromCartFailure = createAction(
    '[Cart] Remove From Cart Failure',
    props<{ productId: number; error: Error }>()
);
