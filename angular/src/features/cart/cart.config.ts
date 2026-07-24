/**
 * Selects which cart state implementation the UI consumes.
 *
 * - `'store'`   -> Signals service (src/features/cart/store)
 * - `'machine'` -> XState machine  (src/features/cart/machine)
 * - `'redux'`   -> NgRx store      (src/features/cart/redux)
 *
 * All implementations are exposed behind the same `CartFacade` API
 * (`cartItems`, `cartStatus`, `cartError` signals + `addToCart`/
 * `removeFromCart`), so swapping backends is just a matter of changing
 * this constant (or the `NG_CART_BACKEND` env var).
 *
 * In tests, override via `NG_CART_BACKEND` env var (see `getCartBackend`),
 * e.g. `vi.stubEnv('NG_CART_BACKEND', 'machine')`.
 */
export type CartBackend = 'store' | 'machine' | 'redux';

export const CART_BACKEND: CartBackend = 'store';

const isCartBackend = (value: string | undefined): value is CartBackend =>
    value === 'store' || value === 'machine' || value === 'redux';

export const getCartBackend = (): CartBackend => {
    const envBackend = import.meta.env['NG_CART_BACKEND'] as string | undefined;

    return isCartBackend(envBackend) ? envBackend : CART_BACKEND;
};
