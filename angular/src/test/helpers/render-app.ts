import { TestBed } from '@angular/core/testing';
import { render } from '@testing-library/angular';
import { vi } from 'vitest';
import { appConfig } from '@/app/app.config';
import type { CartBackend } from '@/features/cart/cart.config';
import { saveCartItems } from '@/features/cart/machine/cart.persistence';
import { CartStoreService } from '@/features/cart/store/cart-store.service';
import { ProductsListService } from '@/features/products-list/services/products-list.service';

/**
 * Resets the state that could otherwise leak between integration tests:
 *
 * - `localStorage` — the single source of truth every cart backend
 *   (`store`, `machine`, `redux`) hydrates its initial `cartItems` from
 *   (see `features/cart/machine/cart.persistence.ts`).
 * - The signals-backed singletons (`ProductsListService`,
 *   `CartStoreService`) still attached to the *previous* test's TestBed
 *   module, in case anything reads them before that module is torn down.
 *
 * The `'machine'` and `'redux'` backends don't need an equivalent explicit
 * reset here: each `renderApp()` call configures a brand-new TestBed
 * module via `appConfig`'s `CartFacade` factory, which constructs a fresh
 * `CartMachineService` actor / isolated NgRx store from scratch — both of
 * which re-hydrate from `localStorage` on construction.
 */
export const resetStores = (): void => {
    localStorage.clear();
    TestBed.inject(ProductsListService).reset();
    TestBed.inject(CartStoreService).reset();
};

/**
 * `render()` calls `TestBed.configureTestingModule()`, which throws once
 * the previous test's module has already been instantiated (e.g. by a
 * prior `render()` call). Resetting here — after reading/clearing the
 * root singletons above, but before the next `render()` — keeps each test
 * isolated without needing a custom Vitest/Angular cleanup hook.
 */
export const setupIntegrationTest = async ({
    cartBackend = 'store',
}: { cartBackend?: CartBackend } = {}): Promise<void> => {
    vi.stubEnv('NG_CART_BACKEND', cartBackend);
    resetStores();
    TestBed.resetTestingModule();
};

/**
 * Renders the whole app (products list + cart sidebar) using the real
 * application providers from `app.config.ts`, so integration tests
 * exercise the same DI wiring as the running app. `AppComponent` is
 * imported dynamically so it picks up whichever `CartFacade` the active
 * `NG_CART_BACKEND` resolves to (set via `setupIntegrationTest`).
 */
export const renderApp = async () => {
    const { AppComponent } = await import('@/app/app.component');

    return render(AppComponent, { providers: appConfig.providers });
};

/**
 * Seeds the cart with a single line item before the app renders, mirroring
 * the React `seedCartWithItem()` test helper.
 *
 * All three cart backends hydrate their initial `cartItems` from the same
 * `localStorage` key (see `features/cart/machine/cart.persistence.ts`), so
 * writing there is sufficient regardless of which backend is active — the
 * `backend` parameter is kept for parity with the React helper's signature
 * and call sites.
 */
export const seedCartWithItem = async (
    quantity: number,
    productId: number,
    _backend: CartBackend
): Promise<void> => {
    saveCartItems([{ productId, quantity }]);
};
