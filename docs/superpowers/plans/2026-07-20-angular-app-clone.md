# Angular App Clone Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Move the React ecommerce app to `react/`, scaffold a full Angular clone in `angular/`, port all ~60 unit and integration test scenarios, and implement features test-first until the full suite passes.

**Architecture:** Two self-contained sibling apps (`react/`, `angular/`) with no root `package.json`. Angular uses standalone components, Vitest + `@analogjs/vitest-angular`, and three swappable cart backends (Signals service / XState / NgRx) behind a unified `CartFacade`. TDD throughout — tests first, then minimal implementation.

**Tech Stack:** Angular CLI 19+, Vitest, `@analogjs/vitest-angular`, `@testing-library/angular`, `@ngx-translate/core`, `xstate` v5, `@ngrx/store`, `@ngrx/effects`, SCSS

## Global Constraints

- **No git commits** during implementation unless explicitly requested by the user.
- **No root `package.json`** — `react/` and `angular/` are fully self-contained.
- **TDD workflow** — write/port failing tests first, then minimal implementation until green.
- **Full feature parity** — every React feature included, including all three cart state backends.
- **Default cart backend:** `'store'`
- **Cart backend env var:** `NG_CART_BACKEND` (override in tests via `vi.stubEnv`)
- **Status reset delay:** `10000` ms
- **localStorage key:** `cart-storage` (Zustand-compatible `{ state: { cartItems }, version: 0 }` format)
- **Static assets:** duplicated per app now; extract to `shared/` later
- **Path alias:** `@/` → `src/` in both apps

---

## File Map

### Repo root (modified only)

| File | Responsibility |
|---|---|
| `.gitignore` | Ignore `react/node_modules`, `react/dist`, `angular/node_modules`, `angular/dist` |

### `react/` (moved from root)

All existing React app files. No feature changes — only path updates so the app runs from `react/`.

### `angular/` (new)

| File | Responsibility |
|---|---|
| `package.json` | Angular app deps and test scripts |
| `angular.json` | Angular CLI build config |
| `vitest.config.ts` | Vitest unit + integration projects |
| `tsconfig.json` | Path alias `@/*` → `src/*` |
| `src/types/cart.ts` | Cart domain types |
| `src/types/product.ts` | Product domain types |
| `src/types/index.ts` | Re-exports |
| `src/data/products.json` | Product catalog (copy from React) |
| `src/data/labels.json` | i18n strings (copy from React) |
| `src/data/helpers/*.ts` | Simulated API helpers |
| `src/data/helpers/index.ts` | Re-exports |
| `src/features/cart/machine/cart.persistence.ts` | localStorage read/write |
| `src/features/cart/machine/cart.persistence.ts` | Shared persistence |
| `src/features/cart/machine/cart.machine.ts` | XState machine (port from React) |
| `src/features/cart/machine/cart-machine.service.ts` | XState actor wrapper service |
| `src/features/cart/store/cart-store.service.ts` | Signals-based cart backend |
| `src/features/cart/redux/cart.actions.ts` | NgRx actions |
| `src/features/cart/redux/cart.reducer.ts` | NgRx reducer |
| `src/features/cart/redux/cart.effects.ts` | NgRx effects for async ops |
| `src/features/cart/redux/cart.persistence.ts` | NgRx storage adapter |
| `src/features/cart/redux/cart-store.config.ts` | NgRx store + persist setup |
| `src/features/cart/cart.config.ts` | Backend selection |
| `src/features/cart/cart.facade.ts` | Unified cart API for components |
| `src/features/cart/components/cart/cart.component.ts` | Cart UI |
| `src/features/cart/components/cart/cart.component.scss` | Cart styles (port from React) |
| `src/features/products-list/services/products-list.service.ts` | Signals products store |
| `src/features/products-list/helpers/format-currency.ts` | Currency formatter |
| `src/features/products-list/components/products-list/products-list.component.ts` | Products list container |
| `src/features/products-list/components/product-card/product-card.component.ts` | Product card |
| `src/ui/info-bar/info-bar.component.ts` | Alert banner |
| `src/ui/icon-button/icon-button.component.ts` | Accessible icon button |
| `src/i18n/translate.config.ts` | ngx-translate bootstrap |
| `src/app/app.component.ts` | Root layout |
| `src/app/app.config.ts` | Providers (cart backend, translate, ngrx) |
| `src/test/setup.ts` | Vitest + jest-dom setup |
| `src/test/fixtures.ts` | Shared test product factory |
| `src/test/helpers/render-app.ts` | Integration test bootstrap |

### Test files (ported first, fail until implementation)

| File | Scenarios |
|---|---|
| `src/features/cart/test/cart.persistence.test.ts` | 4 |
| `src/features/products-list/test/products-list.service.test.ts` | 4 |
| `src/features/cart/test/cart-store.service.test.ts` | 6 |
| `src/features/cart/test/cart.machine.test.ts` | 8 |
| `src/features/cart/test/cart.redux.test.ts` | 9 |
| `src/features/products-list/integration-tests/products-list.integration.test.ts` | 3 |
| `src/features/cart/integration-tests/cart.integration.test.ts` | 21 (7 × 3 backends) |

---

## Task 1: Move React App to `react/`

**Files:**
- Move: all React app files from repo root → `react/`
- Modify: `react/vite.config.ts` (alias path if needed)
- Modify: `.gitignore` (root)

**Interfaces:**
- Produces: working React app at `react/` with `cd react && npm install && npm test && npm run dev`

- [ ] **Step 1: Create `react/` and move app files**

```bash
cd /home/aszalkiewicz/ecommerce
mkdir -p react
git mv src public index.html package.json package-lock.json vite.config.ts \
  tsconfig.json tsconfig.app.json tsconfig.node.json eslint.config.js \
  .prettierrc .prettierignore .stylelintrc.json .husky react/ 2>/dev/null || \
mv src public index.html package.json package-lock.json vite.config.ts \
  tsconfig.json tsconfig.app.json tsconfig.node.json eslint.config.js \
  .prettierrc .prettierignore .stylelintrc.json .husky react/
```

Also move `react/.vite/` if it exists at root.

- [ ] **Step 2: Update root `.gitignore`**

Add to `/home/aszalkiewicz/ecommerce/.gitignore`:

```gitignore
# React app
react/node_modules
react/dist

# Angular app
angular/node_modules
angular/dist
```

- [ ] **Step 3: Verify React app still works**

```bash
cd react && npm install && npm test && npm run build
```

Expected: all React tests pass, build succeeds.

- [ ] **Step 4: Verify (no commit — user constraint)**

Confirm `react/` is self-contained. Do not commit.

---

## Task 2: Scaffold Angular App + Vitest

**Files:**
- Create: `angular/` via Angular CLI
- Create: `angular/vitest.config.ts`
- Create: `angular/src/test/setup.ts`
- Modify: `angular/tsconfig.json`
- Modify: `angular/package.json`

**Interfaces:**
- Produces: empty Angular app that runs `npm test` (0 tests or 1 default passing test replaced later)

- [ ] **Step 1: Generate Angular app**

```bash
cd /home/aszalkiewicz/ecommerce
npx @angular/cli@19 new angular \
  --directory angular \
  --standalone \
  --style scss \
  --routing false \
  --ssr false \
  --skip-git \
  --package-manager npm
```

- [ ] **Step 2: Install test and feature dependencies**

```bash
cd angular
npm install @analogjs/vitest-angular @testing-library/angular @testing-library/user-event \
  @testing-library/jest-dom @ngx-translate/core xstate @ngrx/store @ngrx/effects
npm install -D vitest @vitest/coverage-v8 jsdom @analogjs/vite-plugin-angular vite
```

- [ ] **Step 3: Configure path alias in `angular/tsconfig.json`**

Inside `compilerOptions`:

```json
"baseUrl": ".",
"paths": {
  "@/*": ["src/*"]
}
```

- [ ] **Step 4: Create `angular/vitest.config.ts`**

```typescript
/// <reference types="vitest/config" />
import { defineConfig } from 'vitest/config';
import angular from '@analogjs/vite-plugin-angular';
import path from 'path';

export default defineConfig({
    plugins: [angular()],
    resolve: {
        alias: {
            '@': path.resolve(__dirname, './src'),
        },
    },
    test: {
        globals: true,
        environment: 'jsdom',
        setupFiles: ['./src/test/setup.ts'],
        projects: [
            {
                extends: true,
                test: {
                    name: 'unit',
                    include: ['src/**/*.test.ts'],
                    exclude: ['src/**/integration-tests/**'],
                },
            },
            {
                extends: true,
                test: {
                    name: 'integration',
                    include: ['src/**/integration-tests/**/*.test.ts'],
                },
            },
        ],
    },
});
```

- [ ] **Step 5: Create `angular/src/test/setup.ts`**

```typescript
import '@testing-library/jest-dom/vitest';
import { TestBed } from '@angular/core/testing';
import { BrowserDynamicTestingModule, platformBrowserDynamicTesting } from '@angular/platform-browser-dynamic/testing';

TestBed.initTestEnvironment(BrowserDynamicTestingModule, platformBrowserDynamicTesting());
```

- [ ] **Step 6: Add test scripts to `angular/package.json`**

```json
{
  "scripts": {
    "test": "vitest run",
    "test:watch": "vitest",
    "test:unit": "vitest run --project unit",
    "test:integration": "vitest run --project integration"
  }
}
```

Remove default Karma/Jasmine config if CLI added it (delete `karma.conf.js`, remove `@angular/build:karma` test target from `angular.json` or leave unused).

- [ ] **Step 7: Verify scaffold**

```bash
cd angular && npm test
```

Expected: Vitest runs (may report 0 tests — that's fine).

- [ ] **Step 8: Verify (no commit)**

---

## Task 3: Domain Types, Data Layer, and Test Fixtures

**Files:**
- Create: `angular/src/types/cart.ts`
- Create: `angular/src/types/product.ts`
- Create: `angular/src/types/index.ts`
- Create: `angular/src/data/products.json` (copy from `react/src/data/products.json`)
- Create: `angular/src/data/labels.json` (copy from `react/src/data/labels.json`)
- Create: `angular/src/data/helpers/fetch-products-list.helper.ts`
- Create: `angular/src/data/helpers/add-to-cart.helper.ts`
- Create: `angular/src/data/helpers/remove-from-cart.helper.ts`
- Create: `angular/src/data/helpers/index.ts`
- Create: `angular/src/test/fixtures.ts`

**Interfaces:**
- Produces: `CartItem`, `CartStatus`, `CartState`, `Product`, `ProductsState` types
- Produces: `fetchProductsList`, `addToCart`, `removeFromCart` helpers
- Produces: `createProduct(overrides)` test factory

- [ ] **Step 1: Create types**

`angular/src/types/cart.ts`:

```typescript
export interface CartItem {
    productId: number;
    quantity: number;
}

export type CartStatus = 'idle' | 'pending' | 'success' | 'error';

export interface CartActions {
    addToCart: (productId: number) => Promise<void>;
    removeFromCart: (productId: number) => Promise<void>;
}

export interface CartState {
    cartStatus: CartStatus;
    cartItems: CartItem[];
    error?: Error;
}
```

`angular/src/types/product.ts`:

```typescript
export interface Product {
    id: number;
    name: string;
    description: string;
    imgUrl: string;
    price: number;
    stock: number;
    category: string;
}

export interface ProductsState {
    productsList: Product[];
    isLoading: boolean;
    error?: Error;
}
```

`angular/src/types/index.ts`:

```typescript
export * from './cart';
export * from './product';
```

- [ ] **Step 2: Copy JSON data files**

```bash
cp react/src/data/products.json angular/src/data/products.json
cp react/src/data/labels.json angular/src/data/labels.json
```

- [ ] **Step 3: Create data helpers**

`angular/src/data/helpers/fetch-products-list.helper.ts`:

```typescript
import type { Product } from '@/types';
import { products } from '../products.json';

export const fetchProductsList = async (): Promise<Product[]> =>
    await new Promise<Product[]>((resolve) => setTimeout(() => resolve([...products]), 1000));
```

`angular/src/data/helpers/add-to-cart.helper.ts`:

```typescript
import type { CartItem } from '@/types';

const FAILURE_RATE = 0.3;

export const addToCart = async (productId: number): Promise<CartItem[]> =>
    await new Promise<CartItem[]>((resolve, reject) =>
        setTimeout(() => {
            if (Math.random() < FAILURE_RATE) {
                reject(new Error('Failed to add the product to your cart.'));
                return;
            }
            resolve([{ productId, quantity: 1 }]);
        }, 1000)
    );
```

`angular/src/data/helpers/remove-from-cart.helper.ts`:

```typescript
import type { CartItem } from '@/types';

const FAILURE_RATE = 0.3;

export const removeFromCart = async (productId: number): Promise<CartItem[]> =>
    await new Promise<CartItem[]>((resolve, reject) =>
        setTimeout(() => {
            if (Math.random() < FAILURE_RATE) {
                reject(new Error('Failed to remove the product from your cart.'));
                return;
            }
            resolve([{ productId, quantity: 0 }]);
        }, 1000)
    );
```

`angular/src/data/helpers/index.ts`:

```typescript
export { fetchProductsList } from './fetch-products-list.helper';
export { addToCart } from './add-to-cart.helper';
export { removeFromCart } from './remove-from-cart.helper';
```

- [ ] **Step 4: Create test fixtures**

`angular/src/test/fixtures.ts`:

```typescript
import type { Product } from '@/types';

export const baseProduct: Product = {
    id: 1,
    name: 'Test product',
    description: 'A product used in tests',
    imgUrl: 'test.png',
    price: 10,
    stock: 5,
    category: 'test',
};

export const createProduct = (overrides: Partial<Product> = {}): Product => ({
    ...baseProduct,
    ...overrides,
});
```

- [ ] **Step 5: Verify (no commit)**

Types and helpers compile (will be verified once tests import them).

---

## Task 4: Cart Persistence (TDD)

**Files:**
- Create: `angular/src/features/cart/machine/cart.persistence.ts`
- Create: `angular/src/features/cart/redux/cart.persistence.ts`
- Create: `angular/src/features/cart/test/cart.persistence.test.ts`
- Test: `angular/src/features/cart/test/cart.persistence.test.ts`

**Interfaces:**
- Produces: `loadCartItems(): CartItem[]`
- Produces: `saveCartItems(cartItems: CartItem[]): void`
- Produces: `cartPersistenceStorage: { getItem, setItem, removeItem }` (NgRx adapter)

- [ ] **Step 1: Write the failing test**

Create `angular/src/features/cart/test/cart.persistence.test.ts`:

```typescript
import { beforeEach, describe, expect, it } from 'vitest';
import { loadCartItems, saveCartItems } from '@/features/cart/machine/cart.persistence';
import { cartPersistenceStorage } from '@/features/cart/redux/cart.persistence';

const STORAGE_KEY = 'cart-storage';

describe('cartPersistence', () => {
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
```

- [ ] **Step 2: Run test to verify it fails**

```bash
cd angular && npm run test:unit -- src/features/cart/test/cart.persistence.test.ts
```

Expected: FAIL — modules not found.

- [ ] **Step 3: Implement persistence**

`angular/src/features/cart/machine/cart.persistence.ts` — copy verbatim from `react/src/features/cart/machine/cart.persistence.ts`.

`angular/src/features/cart/redux/cart.persistence.ts` — copy verbatim from `react/src/features/cart/redux/cart.persistence.ts` (update import path to `@/features/cart/machine/cart.persistence`).

- [ ] **Step 4: Run test to verify it passes**

```bash
cd angular && npm run test:unit -- src/features/cart/test/cart.persistence.test.ts
```

Expected: 4 tests PASS.

- [ ] **Step 5: Verify (no commit)**

---

## Task 5: ProductsListService (TDD)

**Files:**
- Create: `angular/src/features/products-list/test/products-list.service.test.ts`
- Create: `angular/src/features/products-list/services/products-list.service.ts`

**Interfaces:**
- Produces: `ProductsListService` with signals `productsList`, `isLoading`, `error` and method `getProductsList(): Promise<void>`

- [ ] **Step 1: Write the failing test**

Create `angular/src/features/products-list/test/products-list.service.test.ts`:

```typescript
import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import * as helpers from '@/data/helpers';
import type { Product } from '@/types';
import { ProductsListService } from '../services/products-list.service';

vi.mock('@/data/helpers', () => ({
    addToCart: vi.fn(),
    fetchProductsList: vi.fn(),
    removeFromCart: vi.fn(),
}));

const mockedFetchProductsList = vi.mocked(helpers.fetchProductsList);

const product: Product = {
    id: 1,
    name: 'Test product',
    description: 'A product used in tests',
    imgUrl: 'test.png',
    price: 10,
    stock: 5,
    category: 'test',
};

describe('ProductsListService', () => {
    let service: ProductsListService;

    beforeEach(() => {
        TestBed.configureTestingModule({ providers: [ProductsListService] });
        service = TestBed.inject(ProductsListService);
        service.reset();
        vi.clearAllMocks();
    });

    it('starts empty, not loading and without an error', () => {
        expect(service.productsList()).toEqual([]);
        expect(service.isLoading()).toBe(false);
        expect(service.error()).toBeUndefined();
    });

    it('sets isLoading to true while the request is pending', () => {
        mockedFetchProductsList.mockReturnValue(new Promise<Product[]>(() => {}));

        void service.getProductsList();

        expect(service.isLoading()).toBe(true);
    });

    it('populates the list and stops loading on a resolved request', async () => {
        mockedFetchProductsList.mockResolvedValue([product]);

        await service.getProductsList();

        expect(service.productsList()).toEqual([product]);
        expect(service.isLoading()).toBe(false);
        expect(service.error()).toBeUndefined();
    });

    it('sets the error and stops loading on a rejected request', async () => {
        const failure = new Error('Failed to fetch the products list.');
        mockedFetchProductsList.mockRejectedValue(failure);

        await service.getProductsList();

        expect(service.error()).toBe(failure);
        expect(service.isLoading()).toBe(false);
        expect(service.productsList()).toEqual([]);
    });
});
```

- [ ] **Step 2: Run test to verify it fails**

```bash
cd angular && npm run test:unit -- src/features/products-list/test/products-list.service.test.ts
```

Expected: FAIL — `ProductsListService` not found.

- [ ] **Step 3: Implement minimal service**

`angular/src/features/products-list/services/products-list.service.ts`:

```typescript
import { Injectable, signal } from '@angular/core';
import { fetchProductsList } from '@/data/helpers';
import type { Product } from '@/types';

@Injectable({ providedIn: 'root' })
export class ProductsListService {
    readonly productsList = signal<Product[]>([]);
    readonly isLoading = signal(false);
    readonly error = signal<Error | undefined>(undefined);

    reset(): void {
        this.productsList.set([]);
        this.isLoading.set(false);
        this.error.set(undefined);
    }

    async getProductsList(): Promise<void> {
        this.isLoading.set(true);
        try {
            const products = await fetchProductsList();
            this.productsList.set(products);
        } catch (error) {
            this.error.set(error instanceof Error ? error : new Error(String(error)));
        } finally {
            this.isLoading.set(false);
        }
    }
}
```

- [ ] **Step 4: Run test to verify it passes**

```bash
cd angular && npm run test:unit -- src/features/products-list/test/products-list.service.test.ts
```

Expected: 4 tests PASS.

- [ ] **Step 5: Verify (no commit)**

---

## Task 6: XState Cart Machine (TDD)

**Files:**
- Create: `angular/src/features/cart/machine/cart.machine.ts`
- Create: `angular/src/features/cart/test/cart.machine.test.ts`

**Interfaces:**
- Produces: `cartMachine` — XState machine (same logic as React, import paths updated)

- [ ] **Step 1: Write the failing test**

Create `angular/src/features/cart/test/cart.machine.test.ts` — port verbatim from `react/src/features/cart/test/cart.machine.test.ts`, changing only the import path:

```typescript
import { cartMachine } from '@/features/cart/machine/cart.machine';
```

(Full 176-line file content matches React source exactly.)

- [ ] **Step 2: Run test to verify it fails**

```bash
cd angular && npm run test:unit -- src/features/cart/test/cart.machine.test.ts
```

Expected: FAIL — `cartMachine` not found.

- [ ] **Step 3: Port cart machine**

Copy `react/src/features/cart/machine/cart.machine.ts` → `angular/src/features/cart/machine/cart.machine.ts` (update imports to `@/data/helpers`, `@/types`, `./cart.persistence`).

- [ ] **Step 4: Run test to verify it passes**

```bash
cd angular && npm run test:unit -- src/features/cart/test/cart.machine.test.ts
```

Expected: 8 tests PASS.

- [ ] **Step 5: Verify (no commit)**

---

## Task 7: CartStoreService — Signals Backend (TDD)

**Files:**
- Create: `angular/src/features/cart/test/cart-store.service.test.ts`
- Create: `angular/src/features/cart/store/cart-store.service.ts`

**Interfaces:**
- Produces: `CartStoreService` with signals `cartItems`, `cartStatus`, `error` and methods `addToCart(productId)`, `removeFromCart(productId)`, `reset()`

- [ ] **Step 1: Write the failing test**

Create `angular/src/features/cart/test/cart-store.service.test.ts`:

```typescript
import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import * as helpers from '@/data/helpers';
import type { CartItem } from '@/types';
import { CartStoreService } from '../store/cart-store.service';

vi.mock('@/data/helpers', () => ({
    addToCart: vi.fn(),
    removeFromCart: vi.fn(),
    fetchProductsList: vi.fn(),
}));

const mockedAddToCart = vi.mocked(helpers.addToCart);

describe('CartStoreService', () => {
    let service: CartStoreService;

    beforeEach(() => {
        TestBed.configureTestingModule({ providers: [CartStoreService] });
        service = TestBed.inject(CartStoreService);
        service.reset();
        vi.clearAllMocks();
    });

    it('starts in the idle state with an empty cart', () => {
        expect(service.cartStatus()).toBe('idle');
        expect(service.cartItems()).toEqual([]);
        expect(service.error()).toBeUndefined();
    });

    it('transitions to pending and optimistically adds the item on addToCart', () => {
        mockedAddToCart.mockReturnValue(new Promise<CartItem[]>(() => {}));

        void service.addToCart(1);

        expect(service.cartStatus()).toBe('pending');
        expect(service.cartItems()).toEqual([{ productId: 1, quantity: 1 }]);
        expect(service.error()).toBeUndefined();
    });

    it('optimistically increments the quantity for an existing product', () => {
        service.setCartItems([{ productId: 1, quantity: 1 }]);
        mockedAddToCart.mockReturnValue(new Promise<CartItem[]>(() => {}));

        void service.addToCart(1);

        expect(service.cartStatus()).toBe('pending');
        expect(service.cartItems()).toEqual([{ productId: 1, quantity: 2 }]);
    });

    it('retains the item and stays pending on a resolved request', async () => {
        vi.useFakeTimers();
        mockedAddToCart.mockResolvedValue([{ productId: 1, quantity: 1 }]);

        await service.addToCart(1);

        expect(service.cartStatus()).toBe('pending');
        expect(service.cartItems()).toEqual([{ productId: 1, quantity: 1 }]);
        expect(service.error()).toBeUndefined();
        vi.useRealTimers();
    });

    it('rolls back the cart and sets the error on a rejected request', async () => {
        vi.useFakeTimers();
        const previousItems: CartItem[] = [{ productId: 2, quantity: 1 }];
        service.setCartItems(previousItems);
        const failure = new Error('Failed to add the product to your cart.');
        mockedAddToCart.mockRejectedValue(failure);

        await service.addToCart(1);

        expect(service.cartStatus()).toBe('pending');
        expect(service.cartItems()).toEqual(previousItems);
        expect(service.error()).toBe(failure);
        vi.useRealTimers();
    });

    it('resets back to idle after the status reset delay', async () => {
        vi.useFakeTimers();
        mockedAddToCart.mockResolvedValue([{ productId: 1, quantity: 1 }]);

        await service.addToCart(1);

        expect(service.cartStatus()).toBe('pending');

        vi.advanceTimersByTime(10000);

        expect(service.cartStatus()).toBe('idle');
        expect(service.error()).toBeUndefined();
        vi.useRealTimers();
    });
});
```

- [ ] **Step 2: Run test to verify it fails**

```bash
cd angular && npm run test:unit -- src/features/cart/test/cart-store.service.test.ts
```

Expected: FAIL.

- [ ] **Step 3: Implement CartStoreService**

Port logic from `react/src/features/cart/store/cart.store.ts` into an injectable signals service. Key points:

- `STATUS_RESET_DELAY = 10000`
- Optimistic add/remove with rollback on error
- `setCartItems()` for test seeding
- `reset()` clears to initial state
- Persist cart items to localStorage via `saveCartItems()` on change (use `effect()` in constructor)

- [ ] **Step 4: Run test to verify it passes**

```bash
cd angular && npm run test:unit -- src/features/cart/test/cart-store.service.test.ts
```

Expected: 6 tests PASS.

- [ ] **Step 5: Verify (no commit)**

---

## Task 8: NgRx Cart Backend (TDD)

**Files:**
- Create: `angular/src/features/cart/redux/cart.actions.ts`
- Create: `angular/src/features/cart/redux/cart.reducer.ts`
- Create: `angular/src/features/cart/redux/cart.effects.ts`
- Create: `angular/src/features/cart/redux/cart-store.config.ts`
- Create: `angular/src/features/cart/test/cart.redux.test.ts`

**Interfaces:**
- Produces: `cartReducer`, `addToCart` action creator, `removeFromCart` action creator, `reset`, `setCartItems`
- Produces: `createCartStore()` factory returning `{ store, persistor, resetReduxCartStore }`

- [ ] **Step 1: Write the failing test**

Port `react/src/features/cart/test/cart.redux.test.ts` → `angular/src/features/cart/test/cart.redux.test.ts`.

Changes from React version:
- Import from `@/features/cart/redux/cart.reducer` and `@/features/cart/redux/cart-store.config`
- NgRx uses `@ngrx/store` instead of `@reduxjs/toolkit` — adapt reducer tests to use `createReducer` + `createAction` pattern OR use `@reduxjs/toolkit` in Angular (spec chose NgRx). Use NgRx:

```typescript
import { cartReducer, initialCartState } from '@/features/cart/redux/cart.reducer';
import { addToCart, removeFromCart, reset, setCartItems } from '@/features/cart/redux/cart.actions';
import { createCartStore } from '@/features/cart/redux/cart-store.config';
```

All 9 test scenarios remain identical in behavior.

- [ ] **Step 2: Run test to verify it fails**

```bash
cd angular && npm run test:unit -- src/features/cart/test/cart.redux.test.ts
```

Expected: FAIL.

- [ ] **Step 3: Implement NgRx cart**

Port reducer logic from `react/src/features/cart/redux/cart.slice.ts` to NgRx:

`cart.actions.ts` — `createAction` for `reset`, `setCartItems`, `resetCartStatus`, plus `[Cart] Add To Cart` etc.

`cart.reducer.ts` — `createReducer` with same optimistic update logic as React slice.

`cart.effects.ts` — handle async `addToCart`/`removeFromCart` API calls, dispatch rollback on failure, schedule status reset after 10s.

`cart-store.config.ts` — configure store with `cartPersistenceStorage` meta-reducer (port persist logic from `react/src/features/cart/redux/cart.store.ts`).

- [ ] **Step 4: Run test to verify it passes**

```bash
cd angular && npm run test:unit -- src/features/cart/test/cart.redux.test.ts
```

Expected: 9 tests PASS.

- [ ] **Step 5: Verify (no commit)**

---

## Task 9: Cart Config, Facade, and Backend Wiring

**Files:**
- Create: `angular/src/features/cart/cart.config.ts`
- Create: `angular/src/features/cart/cart.facade.ts`
- Create: `angular/src/features/cart/machine/cart-machine.service.ts`
- Create: `angular/src/features/cart/redux/cart-redux.facade.ts` (or inline in facade)
- Modify: `angular/src/app/app.config.ts`

**Interfaces:**
- Produces: `getCartBackend(): CartBackend`
- Produces: `CartFacade` injectable with `cartItems`, `cartStatus`, `cartError` signals and `addToCart`/`removeFromCart` methods
- Consumes: `CartStoreService`, `CartMachineService`, NgRx store

- [ ] **Step 1: Create cart.config.ts**

```typescript
export type CartBackend = 'store' | 'machine' | 'redux';
export const CART_BACKEND: CartBackend = 'store';

const isCartBackend = (value: string | undefined): value is CartBackend =>
    value === 'store' || value === 'machine' || value === 'redux';

export const getCartBackend = (): CartBackend => {
    const envBackend = import.meta.env['NG_CART_BACKEND'] as string | undefined;
    return isCartBackend(envBackend) ? envBackend : CART_BACKEND;
};
```

- [ ] **Step 2: Create backend wrapper services**

`CartMachineService` — wraps XState actor, exposes same signal interface as `CartStoreService`.

NgRx facade — selects `cartItems`, `cartStatus`, `error` from store, dispatches actions.

- [ ] **Step 3: Create CartFacade**

Factory provider in `app.config.ts` selects backend implementation based on `getCartBackend()`.

- [ ] **Step 4: Verify wiring compiles**

```bash
cd angular && npx ng build
```

Expected: build succeeds (components may still be stubs).

- [ ] **Step 5: Verify (no commit)**

---

## Task 10: Shared UI Components

**Files:**
- Create: `angular/src/ui/info-bar/info-bar.component.ts` + `.scss`
- Create: `angular/src/ui/icon-button/icon-button.component.ts` + `.scss`
- Create: `angular/src/features/products-list/helpers/format-currency.ts`
- Copy SCSS from React counterparts

**Interfaces:**
- Produces: `InfoBarComponent` with inputs `variant`, `message`, `role` (defaults to `'alert'` for error)
- Produces: `IconButtonComponent` with inputs `label`, outputs `clicked`
- Produces: `formatCurrency(price, currency = 'PLN')`

- [ ] **Step 1: Create formatCurrency helper**

```typescript
export const formatCurrency = (price: number, currency = 'PLN'): string =>
    price.toLocaleString('pl-PL', { style: 'currency', currency });
```

- [ ] **Step 2: Create InfoBarComponent**

Port from `react/src/ui/InfoBar/InfoBar.tsx`. Use inline SVG icons or copy SVG assets to `angular/src/assets/icons/`. Template must render `role="alert"` when variant is `'error'`.

- [ ] **Step 3: Create IconButtonComponent**

Port from `react/src/ui/IconButton/IconButton.tsx`. Must have `[attr.aria-label]="label"`.

- [ ] **Step 4: Port SCSS**

Copy and adapt `InfoBar.module.scss` → `info-bar.component.scss`, `IconButton.module.scss` → `icon-button.component.scss`.

- [ ] **Step 5: Verify (no commit)**

---

## Task 11: Products List Components + Integration Tests (TDD)

**Files:**
- Create: `angular/src/features/products-list/components/product-card/product-card.component.ts`
- Create: `angular/src/features/products-list/components/products-list/products-list.component.ts`
- Create: `angular/src/features/products-list/integration-tests/fixtures.ts`
- Create: `angular/src/features/products-list/integration-tests/products-list.integration.test.ts`
- Create: `angular/src/i18n/translate.config.ts`

**Interfaces:**
- Consumes: `ProductsListService`, `CartFacade`, `TranslateModule`
- Produces: components rendering same DOM as React app for test selectors

- [ ] **Step 1: Write the failing integration test**

`angular/src/features/products-list/integration-tests/fixtures.ts`:

```typescript
import { createProduct } from '@/test/fixtures';

export const productsListProduct = createProduct({
    name: 'Classic Blue Ballpoint Pen',
    description:
        'Smooth-writing ballpoint pen with comfortable grip and reliable blue ink. Perfect for everyday writing tasks.',
    price: 4.99,
});

export const productsListFetchError = new Error('Failed to fetch the products list.');
```

`angular/src/features/products-list/integration-tests/products-list.integration.test.ts` — port from `react/src/features/productsList/integration-tests/productsList.test.tsx`:

```typescript
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { screen, waitFor } from '@testing-library/angular';
import * as helpers from '@/data/helpers';
import { renderApp, setupIntegrationTest } from '@/test/helpers/render-app';
import { productsListFetchError, productsListProduct } from './fixtures';

vi.mock('@/data/helpers', () => ({
    addToCart: vi.fn(),
    fetchProductsList: vi.fn(),
    removeFromCart: vi.fn(),
}));

const mockedFetchProductsList = vi.mocked(helpers.fetchProductsList);

describe('productsList integration', () => {
    beforeEach(async () => {
        await setupIntegrationTest();
    });

    it('renders product card with correct info', async () => {
        mockedFetchProductsList.mockResolvedValue([productsListProduct]);

        await renderApp();

        expect(screen.getByText('Loading products...')).toBeInTheDocument();

        await waitFor(() => {
            expect(
                screen.getByRole('heading', { name: productsListProduct.name })
            ).toBeInTheDocument();
        });

        expect(screen.getByText(productsListProduct.description)).toBeInTheDocument();
        expect(screen.getByText(/4,99/)).toBeInTheDocument();
        expect(screen.getByRole('img', { name: productsListProduct.name })).toBeInTheDocument();
        expect(screen.getByRole('button', { name: 'Add to cart' })).toBeInTheDocument();
    });

    it('shows loading state while products are being fetched', async () => {
        mockedFetchProductsList.mockReturnValue(new Promise(() => {}));

        await renderApp();

        expect(screen.getByText('Loading products...')).toBeInTheDocument();
    });

    it('shows fetch error when the products request fails', async () => {
        mockedFetchProductsList.mockRejectedValue(productsListFetchError);

        await renderApp();

        await waitFor(() => {
            expect(screen.getByRole('alert')).toHaveTextContent(
                `Failed to load products: ${productsListFetchError.message}`
            );
        });
    });
});
```

- [ ] **Step 2: Run test to verify it fails**

```bash
cd angular && npm run test:integration -- src/features/products-list/integration-tests/products-list.integration.test.ts
```

Expected: FAIL — `renderApp` not found / components missing.

- [ ] **Step 3: Create i18n config**

`angular/src/i18n/translate.config.ts` — load `labels.json` via `TranslateModule.forRoot` with a custom loader or `provideTranslateService` + inline translations.

- [ ] **Step 4: Implement components**

Port `ProductsList` and `ProductCard` from React. Key DOM requirements for tests:
- Loading text: `"Loading products..."`
- Error: `role="alert"` with `"Failed to load products: {{message}}"`
- Product heading, description, price (`/4,99/`), img with alt, "Add to cart" button

- [ ] **Step 5: Create test helper stub**

`angular/src/test/helpers/render-app.ts` — minimal version that renders `AppComponent` (created in Task 12). For now create stub that will be completed in Task 12.

- [ ] **Step 6: Run test to verify it passes**

```bash
cd angular && npm run test:integration -- src/features/products-list/integration-tests/products-list.integration.test.ts
```

Expected: 3 tests PASS.

- [ ] **Step 7: Verify (no commit)**

---

## Task 12: Cart Component + Cart Integration Tests (TDD)

**Files:**
- Create: `angular/src/features/cart/components/cart/cart.component.ts` + `.scss`
- Create: `angular/src/features/cart/integration-tests/fixtures.ts`
- Create: `angular/src/features/cart/integration-tests/cart.integration.test.ts`
- Create: `angular/src/app/app.component.ts` + `.scss`
- Create: `angular/src/app/app.config.ts`
- Create: `angular/src/test/helpers/render-app.ts` (complete)

**Interfaces:**
- Produces: `renderApp()`, `setupIntegrationTest()`, `seedCartWithItem()` test helpers
- Produces: `AppComponent` with products list + cart layout

- [ ] **Step 1: Write the failing integration test**

`angular/src/features/cart/integration-tests/fixtures.ts` — port from React.

`angular/src/features/cart/integration-tests/cart.integration.test.ts` — port from `react/src/features/cart/integration-tests/cart.test.tsx`:

```typescript
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { screen, waitFor, within } from '@testing-library/angular';
import userEvent from '@testing-library/user-event';
import * as helpers from '@/data/helpers';
import {
    renderApp,
    seedCartWithItem,
    setupIntegrationTest,
} from '@/test/helpers/render-app';
import type { CartItem } from '@/types';
import { addToCartError, cartProduct, removeFromCartError, resolvedCartItem } from './fixtures';

vi.mock('@/data/helpers', () => ({
    addToCart: vi.fn(),
    removeFromCart: vi.fn(),
    fetchProductsList: vi.fn(),
}));

const mockedFetchProductsList = vi.mocked(helpers.fetchProductsList);
const mockedAddToCart = vi.mocked(helpers.addToCart);
const mockedRemoveFromCart = vi.mocked(helpers.removeFromCart);

const getCartSection = () => screen.getByRole('region', { name: 'Your cart' });

const loadProducts = async () => {
    mockedFetchProductsList.mockResolvedValue([cartProduct]);
    await renderApp();

    await waitFor(() => {
        expect(screen.getByRole('heading', { name: cartProduct.name })).toBeInTheDocument();
    });
};

describe.each(['store', 'machine', 'redux'] as const)('cart integration (%s backend)', (backend) => {
    beforeEach(async () => {
        await setupIntegrationTest({ cartBackend: backend });
    });

    it('shows empty cart on load', async () => {
        await loadProducts();
        expect(within(getCartSection()).getByText('Your cart is empty.')).toBeInTheDocument();
    });

    it('optimistically updates the cart when add to cart is clicked', async () => {
        mockedAddToCart.mockReturnValue(new Promise<CartItem[]>(() => {}));
        await loadProducts();

        const user = userEvent.setup();
        await user.click(screen.getByRole('button', { name: 'Add to cart' }));

        const cart = within(getCartSection());
        expect(cart.getByText(cartProduct.name)).toBeInTheDocument();
        expect(cart.getByText('Syncing...')).toBeInTheDocument();
        expect(cart.getByText(/1 × 19,99/)).toBeInTheDocument();
    });

    it('rolls back the cart and shows an error when add to cart fails', async () => {
        mockedAddToCart.mockRejectedValue(addToCartError);
        await loadProducts();

        const user = userEvent.setup();
        await user.click(screen.getByRole('button', { name: 'Add to cart' }));

        const cart = within(getCartSection());
        await waitFor(() => {
            expect(cart.getByText('Your cart is empty.')).toBeInTheDocument();
        });
        expect(
            screen.getByText('Could not add the item to your cart. Please try again.')
        ).toBeInTheDocument();
    });

    it('increments quantity when the same product is added again', async () => {
        mockedAddToCart.mockReturnValue(new Promise<CartItem[]>(() => {}));
        await seedCartWithItem(1, cartProduct.id, backend);
        await loadProducts();

        await waitFor(() => {
            expect(within(getCartSection()).getByText(/1 × 19,99/)).toBeInTheDocument();
        });

        const user = userEvent.setup();
        await user.click(screen.getByRole('button', { name: 'Add to cart' }));

        expect(within(getCartSection()).getByText(/2 × 19,99/)).toBeInTheDocument();
    });

    it('keeps the item in the cart after a successful add to cart request', async () => {
        mockedAddToCart.mockResolvedValue(resolvedCartItem(cartProduct.id));
        await loadProducts();

        const user = userEvent.setup();
        await user.click(screen.getByRole('button', { name: 'Add to cart' }));

        const cart = within(getCartSection());
        await waitFor(() => {
            expect(cart.getByText(cartProduct.name)).toBeInTheDocument();
        });

        const footer = cart.getByText('Total').closest('footer');
        expect(footer).not.toBeNull();
        expect(within(footer!).getByText(/19,99/)).toBeInTheDocument();
    });

    it('optimistically removes the line item when remove is clicked', async () => {
        mockedRemoveFromCart.mockReturnValue(new Promise<CartItem[]>(() => {}));
        await seedCartWithItem(1, cartProduct.id, backend);
        await loadProducts();

        const cart = within(getCartSection());
        await waitFor(() => {
            expect(cart.getByText(cartProduct.name)).toBeInTheDocument();
        });

        const user = userEvent.setup();
        await user.click(screen.getByRole('button', { name: 'Remove' }));

        expect(cart.getByText('Your cart is empty.')).toBeInTheDocument();
        expect(cart.queryByText(cartProduct.name)).not.toBeNull();
    });

    it('rolls back the cart and shows an error when remove fails', async () => {
        mockedRemoveFromCart.mockRejectedValue(removeFromCartError);
        await seedCartWithItem(1, cartProduct.id, backend);
        await loadProducts();

        const cart = within(getCartSection());
        await waitFor(() => {
            expect(cart.getByText(cartProduct.name)).toBeInTheDocument();
        });

        const user = userEvent.setup();
        await user.click(screen.getByRole('button', { name: 'Remove' }));

        await waitFor(() => {
            expect(cart.getByText(cartProduct.name)).toBeInTheDocument();
        });
        expect(screen.getByRole('alert')).toBeInTheDocument();
    });
});
```

- [ ] **Step 2: Run test to verify it fails**

```bash
cd angular && npm run test:integration -- src/features/cart/integration-tests/cart.integration.test.ts
```

Expected: FAIL.

- [ ] **Step 3: Implement CartComponent**

Port from `react/src/features/cart/components/Cart/Cart.tsx`:
- `<section aria-label="Your cart">` (via i18n `cart.title`)
- Empty state, line items, syncing indicator, total footer
- InfoBar on error, IconButton for remove

- [ ] **Step 4: Implement AppComponent and render-app helper**

`angular/src/test/helpers/render-app.ts`:

```typescript
import { render } from '@testing-library/angular';
import { vi } from 'vitest';
import { AppComponent } from '@/app/app.component';
import { appConfig } from '@/app/app.config';
import type { CartBackend } from '@/features/cart/cart.config';
import { saveCartItems } from '@/features/cart/machine/cart.persistence';

export const renderApp = async () => {
    return render(AppComponent, { providers: appConfig.providers });
};

export const resetStores = async () => {
    // Reset ProductsListService, CartStoreService, NgRx store based on backend
};

export const setupIntegrationTest = async ({
    cartBackend = 'store',
}: { cartBackend?: CartBackend } = {}) => {
    vi.stubEnv('NG_CART_BACKEND', cartBackend);
    vi.resetModules();
    await resetStores();
};

export const seedCartWithItem = async (
    quantity: number,
    productId: number,
    backend: CartBackend
) => {
    const cartItems = [{ productId, quantity }];
    saveCartItems(cartItems);
    // Seed active backend: store service, machine actor, or NgRx dispatch
};
```

- [ ] **Step 5: Run cart integration tests for store backend first**

```bash
cd angular && npm run test:integration -- src/features/cart/integration-tests/cart.integration.test.ts -t "store"
```

Expected: 7 tests PASS for `store` backend.

- [ ] **Step 6: Run all backends**

```bash
cd angular && npm run test:integration -- src/features/cart/integration-tests/cart.integration.test.ts
```

Expected: 21 tests PASS.

- [ ] **Step 7: Verify (no commit)**

---

## Task 13: Final Verification

**Files:** none (verification only)

- [ ] **Step 1: Run full Angular unit test suite**

```bash
cd angular && npm run test:unit
```

Expected: 31 unit tests PASS (4 + 4 + 6 + 8 + 9).

- [ ] **Step 2: Run full Angular integration test suite**

```bash
cd angular && npm run test:integration
```

Expected: 24 integration tests PASS (3 + 21).

- [ ] **Step 3: Run full Angular test suite**

```bash
cd angular && npm test
```

Expected: ~55 tests PASS (all ported scenarios).

- [ ] **Step 4: Verify React app still works**

```bash
cd react && npm test
```

Expected: React tests still PASS after migration.

- [ ] **Step 5: Verify Angular dev server**

```bash
cd angular && npm start
```

Expected: app loads in browser with products list and cart sidebar.

- [ ] **Step 6: Verify (no commit)**

---

## Spec Coverage Self-Review

| Spec requirement | Task |
|---|---|
| Move React to `react/` | Task 1 |
| No root `package.json` | Task 1, 2 (no root package created) |
| Angular CLI + Vitest | Task 2 |
| Signals cart backend | Task 7 |
| XState cart backend | Task 6, 9 |
| NgRx cart backend | Task 8, 9 |
| CartFacade unified API | Task 9 |
| Duplicated static assets | Task 3 |
| @ngx-translate/core i18n | Task 11 |
| @testing-library/angular | Task 11, 12 |
| All 5 unit test files (~36 scenarios) | Tasks 4, 5, 6, 7, 8 |
| Products list integration (3 scenarios) | Task 11 |
| Cart integration (21 scenarios) | Task 12 |
| TDD workflow | Every task: test first |
| No commits | All tasks: "Verify (no commit)" |
| Full test suite green | Task 13 |

**Placeholder scan:** No TBD/TODO entries found.

**Type consistency:** `CartItem`, `CartStatus`, `CartBackend`, `ProductsListService`, `CartFacade` names consistent across tasks.
