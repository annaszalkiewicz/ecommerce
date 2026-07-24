import { Injectable, inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { from, merge, of, timer } from 'rxjs';
import { catchError, map, mergeMap } from 'rxjs/operators';
import { addToCart as addToCartApi, removeFromCart as removeFromCartApi } from '@/data/helpers';
import {
    addToCart,
    addToCartFailure,
    addToCartSuccess,
    removeFromCart,
    removeFromCartFailure,
    removeFromCartSuccess,
    resetCartStatus,
} from './cart.actions';

export const STATUS_RESET_DELAY = 10000;

const toError = (error: unknown, fallbackMessage: string): Error =>
    error instanceof Error ? error : new Error(fallbackMessage);

@Injectable()
export class CartEffects {
    private readonly actions$ = inject(Actions);

    readonly addToCart$ = createEffect(() =>
        this.actions$.pipe(
            ofType(addToCart),
            mergeMap(({ productId }) =>
                from(addToCartApi(productId)).pipe(
                    map(() => addToCartSuccess({ productId })),
                    catchError((error) =>
                        of(
                            addToCartFailure({
                                productId,
                                error: toError(
                                    error,
                                    'Failed to add the product to your cart.'
                                ),
                            })
                        )
                    ),
                    mergeMap((resultAction) =>
                        merge(
                            of(resultAction),
                            timer(STATUS_RESET_DELAY).pipe(map(() => resetCartStatus()))
                        )
                    )
                )
            )
        )
    );

    readonly removeFromCart$ = createEffect(() =>
        this.actions$.pipe(
            ofType(removeFromCart),
            mergeMap(({ productId }) =>
                from(removeFromCartApi(productId)).pipe(
                    map(() => removeFromCartSuccess({ productId })),
                    catchError((error) =>
                        of(
                            removeFromCartFailure({
                                productId,
                                error: toError(
                                    error,
                                    'Failed to remove the product from your cart.'
                                ),
                            })
                        )
                    ),
                    mergeMap((resultAction) =>
                        merge(
                            of(resultAction),
                            timer(STATUS_RESET_DELAY).pipe(map(() => resetCartStatus()))
                        )
                    )
                )
            )
        )
    );
}
