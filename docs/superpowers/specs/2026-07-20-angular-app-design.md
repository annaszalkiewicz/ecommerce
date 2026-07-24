# Angular App Clone — Design Spec

**Date:** 2026-07-20  
**Status:** Approved  
**Goal:** Add a full Angular clone of the existing React ecommerce mentoring app, developed test-first (TDD). All unit and integration test scenarios from the React app are ported to Angular equivalents. All tests pass when implementation is complete.

---

## Constraints

- **No git commits** during implementation unless explicitly requested by the user.
- **No root `package.json`** — `react/` and `angular/` are fully self-contained apps.
- **TDD workflow** — tests are written (ported) first and fail; implementation follows until green.
- **Full feature parity** — every React feature is included, including all three cart state backends.

---

## Decisions Summary

| Topic | Decision |
|---|---|
| Repo layout | Move React app to `react/`, new app in `angular/` |
| Angular tooling | Angular CLI + Vitest via `@analogjs/vitest-angular` |
| Cart `store` backend | Angular Signals service (Zustand equivalent) |
| Cart `machine` backend | XState v5 (same library, same machine logic) |
| Cart `redux` backend | NgRx (Redux equivalent) |
| Static assets | Duplicated per app now; extract to `shared/` later |
| i18n | `@ngx-translate/core` with duplicated `labels.json` |
| Integration tests | `@testing-library/angular` (RTL equivalent) |
| Styling | Component-scoped SCSS (port existing styles) |

---

## Repository Structure

```
ecommerce/
├── react/                              # existing app, moved from root
│   ├── package.json
│   ├── vite.config.ts
│   ├── src/
│   └── ...
├── angular/                            # new Angular app
│   ├── package.json
│   ├── angular.json
│   ├── vitest.config.ts
│   └── src/
│       ├── app/
│       │   ├── app.component.ts
│       │   ├── app.component.scss
│       │   └── app.config.ts
│       ├── features/
│       │   ├── products-list/
│       │   │   ├── components/
│       │   │   ├── services/
│       │   │   ├── test/
│       │   │   └── integration-tests/
│       │   └── cart/
│       │       ├── components/
│       │       ├── store/              # Signals service
│       │       ├── machine/            # XState actor service
│       │       ├── redux/              # NgRx slice + effects
│       │       ├── cart.config.ts
│       │       ├── cart.facade.ts
│       │       ├── test/
│       │       └── integration-tests/
│       ├── ui/
│       │   ├── info-bar/
│       │   └── icon-button/
│       ├── data/
│       │   ├── products.json           # duplicated from react
│       │   ├── labels.json             # duplicated from react
│       │   └── helpers/
│       ├── types/
│       ├── i18n/
│       └── test/
│           ├── setup.ts
│           ├── fixtures.ts
│           └── helpers/
│               └── render-app.ts
└── docs/
    └── superpowers/
        └── specs/
            └── 2026-07-20-angular-app-design.md
```

### React Migration

Move all React app files from repo root into `react/`:

- `src/`, `public/`, `index.html`, config files (`vite.config.ts`, `tsconfig*.json`, `eslint.config.js`, etc.)
- `package.json`, `package-lock.json`, `.husky/`, `.prettierrc`, `.stylelintrc.json`

Update internal paths:

- Vite `resolve.alias` (`@/` → `./src/`)
- Husky/lint-staged paths if they reference root-relative paths
- `.gitignore` entries for both app `dist/` and `node_modules/` paths

The React app must continue to work independently from `react/` (`npm install && npm test && npm run dev`).

---

## Angular App Architecture

### Framework & Conventions

- **Angular CLI** scaffold with standalone components (no NgModules).
- **TypeScript** strict mode, matching React app types.
- **SCSS** per component — port existing `.module.scss` styles to component stylesheets.
- **Path alias:** `@/` → `src/` (via `tsconfig` paths).

### Feature Mapping

| React | Angular |
|---|---|
| `App.tsx` | `app.component.ts` |
| `ProductsList` | `products-list.component.ts` |
| `ProductCard` | `product-card.component.ts` |
| `Cart` | `cart.component.ts` |
| `InfoBar` | `info-bar.component.ts` |
| `IconButton` | `icon-button.component.ts` |
| `useTranslation()` | `TranslateService` / `translate` pipe |
| `cart.hooks.ts` | `CartFacade` injectable service |
| `productsList.store.ts` | `ProductsListService` (Signals) |
| `formatCurrency` helper | Same logic in `products-list/helpers/` |

### Domain Types

Port unchanged from React:

```typescript
// types/cart.ts
interface CartItem { productId: number; quantity: number; }
type CartStatus = 'idle' | 'pending' | 'success' | 'error';
interface CartState { cartStatus: CartStatus; cartItems: CartItem[]; error?: Error; }
interface CartActions { addToCart(productId: number): Promise<void>; removeFromCart(productId: number): Promise<void>; }

// types/product.ts
interface Product { id, name, description, imgUrl, price, stock, category }
interface ProductsState { productsList: Product[]; isLoading: boolean; error?: Error; }
```

### Data Layer

Duplicate and port:

- `data/products.json`
- `data/labels.json`
- `data/helpers/fetchProductsList.helper.ts`
- `data/helpers/addToCart.helper.ts`
- `data/helpers/removeFromCart.helper.ts`

Helpers keep the same simulated API behavior (random failure rate, 1s delay). Unit and integration tests mock these helpers via `vi.mock()`.

### i18n

Use `@ngx-translate/core` + `@ngx-translate/http-loader` (or inline loader with imported `labels.json`).

Translation keys match React's `labels.json` structure so integration test assertions stay identical (e.g. `"Your cart is empty."`, `"Add to cart"`, `"Loading products..."`).

---

## Cart State Management

### Backend Selection

Mirror React's `cart.config.ts`:

```typescript
export type CartBackend = 'store' | 'machine' | 'redux';

export const getCartBackend = (): CartBackend => {
  const envBackend = import.meta.env.NG_CART_BACKEND; // Vitest: vi.stubEnv
  return isCartBackend(envBackend) ? envBackend : 'store';
};
```

Default backend: `'store'`. Override in tests via `vi.stubEnv('NG_CART_BACKEND', backend)`.

### Unified Component API — `CartFacade`

Components inject `CartFacade` instead of calling backend-specific APIs directly. The facade exposes:

```typescript
@Injectable()
export class CartFacade {
  readonly cartItems: Signal<CartItem[]>;
  readonly cartStatus: Signal<CartStatus>;
  readonly cartError: Signal<Error | undefined>;
  addToCart(productId: number): Promise<void>;
  removeFromCart(productId: number): Promise<void>;
}
```

At bootstrap, a factory provider selects the implementation based on `getCartBackend()`:

| Backend | Implementation | Key packages |
|---|---|---|
| `store` | `CartStoreService` — `signal()`, `computed()`, async actions | `@angular/core` signals |
| `machine` | `CartMachineService` — `createActor(cartMachine)` | `xstate` v5 |
| `redux` | NgRx store + effects | `@ngrx/store`, `@ngrx/effects` |

All three backends expose the same optimistic update behavior:

1. On `addToCart` / `removeFromCart`: immediately update local cart (optimistic).
2. Set status to `pending`.
3. On API success: keep cart, stay `pending` until status reset delay (10s), then `idle`.
4. On API failure: rollback to previous cart, set `error`, show alert via `InfoBar`.

### Persistence

Port `cart.persistence.ts` logic shared between backends:

- **Storage key:** `cart-storage`
- **Zustand format** in localStorage (compatible with React app for cross-app testing if needed)
- **Machine backend:** persists on optimistic update via `saveCartItems()`
- **Redux backend:** `ngrx-store-localstorage` meta-reducer with custom storage adapter (port `cart.persistence.ts` adapter)
- **Store backend:** persist via `effect()` on signal changes or equivalent

### Cart Provider Wiring

React uses conditional providers (`CartMachineProvider`, `CartReduxProvider`). Angular equivalent:

```typescript
// app.config.ts
providers: [
  {
    provide: CartFacade,
    useFactory: () => {
      const backend = getCartBackend();
      if (backend === 'redux') return inject(CartReduxFacade);
      if (backend === 'machine') return inject(CartMachineFacade);
      return inject(CartStoreFacade);
    },
  },
  // ... backend-specific providers registered conditionally
]
```

Integration tests override backend via env stub + `TestBed` reconfiguration (port of `setupIntegrationTest`).

---

## Products List

### `ProductsListService` (Signals)

Port `productsList.store.ts` behavior:

- Initial state: `{ productsList: [], isLoading: false, error: undefined }`
- `getProductsList()`: sets `isLoading = true`, calls `fetchProductsList()`, on success populates list, on failure sets error.

### Components

- **`ProductsListComponent`:** loads products on init, shows loading/error/list states.
- **`ProductCardComponent`:** displays product info, price (formatted via `formatCurrency`), image, "Add to cart" button.

---

## UI Components

### `InfoBarComponent`

Port alert/info/success/warning banner. Used for cart errors and product fetch errors. Must expose `role="alert"` for integration tests.

### `IconButtonComponent`

Port icon button used in cart line items (remove button with accessible label `"Remove"`).

---

## Test Strategy

### Tooling

| Concern | Choice |
|---|---|
| Test runner | Vitest |
| Angular integration | `@analogjs/vitest-angular` |
| Unit test environment | `jsdom` + Angular `TestBed` |
| Integration testing | `@testing-library/angular` |
| DOM matchers | `@testing-library/jest-dom` |
| Mocking | `vi.fn()`, `vi.mock()`, `vi.stubEnv()` |

### Project Split

```typescript
// vitest.config.ts — mirrors react/vite.config.ts
projects: [
  {
    name: 'unit',
    include: ['src/**/*.test.ts'],
    exclude: ['src/**/integration-tests/**'],
  },
  {
    name: 'integration',
    include: ['src/**/integration-tests/**/*.test.ts'],
  },
]
```

### npm Scripts

```json
{
  "test": "vitest run",
  "test:watch": "vitest",
  "test:unit": "vitest run --project unit",
  "test:integration": "vitest run --project integration",
  "test:unit:coverage": "vitest run --project unit --coverage",
  "test:integration:coverage": "vitest run --project integration --coverage"
}
```

### Test Inventory (~60 scenarios)

#### Unit Tests (5 files, ~36 scenarios)

| React source | Angular target | Scenarios |
|---|---|---|
| `cart/test/cart.store.test.ts` | `cart/test/cart-store.service.test.ts` | 6 — idle state, optimistic add, increment, resolved, rejected, status reset |
| `cart/test/cart.machine.test.ts` | `cart/test/cart.machine.test.ts` | 8 — idle, hydrate, optimistic add, persist, increment, resolved, rejected, status reset |
| `cart/test/cart.redux.test.ts` | `cart/test/cart.redux.test.ts` | 9 — idle, reset, optimistic add, increment, rejected, resolved, status reset, rehydration, persist |
| `cart/test/cart.persistence.test.ts` | `cart/test/cart.persistence.test.ts` | 4 — getItem empty, read Zustand format, setItem write, removeItem |
| `productsList/test/productsList.store.test.ts` | `products-list/test/products-list.service.test.ts` | 4 — initial state, loading, resolved, rejected |

#### Integration Tests (2 files, ~24 scenarios)

| React source | Angular target | Scenarios |
|---|---|---|
| `productsList/integration-tests/productsList.test.tsx` | `products-list/integration-tests/products-list.integration.test.ts` | 3 — render card, loading state, fetch error |
| `cart/integration-tests/cart.test.tsx` | `cart/integration-tests/cart.integration.test.ts` | 7 × 3 backends = 21 — empty cart, optimistic add, add rollback, increment, successful add, optimistic remove, remove rollback |

### Test Helpers

Port `src/test/helpers/renderApp.tsx` → `src/test/helpers/render-app.ts`:

```typescript
export async function renderApp(options?: { cartBackend?: CartBackend }) {
  if (options?.cartBackend) {
    vi.stubEnv('NG_CART_BACKEND', options.cartBackend);
  }
  await resetStores();
  return render(AppComponent, { providers: appTestProviders });
}

export async function setupIntegrationTest(options?: { cartBackend?: CartBackend }) { ... }
export async function seedCartWithItem(quantity: number, productId: number, backend: CartBackend) { ... }
```

Port fixtures from each feature's `integration-tests/fixtures.ts`.

### TDD Implementation Order

1. **Scaffold** — Angular CLI app in `angular/`, Vitest configured, empty `AppComponent`. All ported tests exist and fail.
2. **Types + data layer** — port types, JSON, helpers. Persistence unit tests go green.
3. **Products list service** — `ProductsListService` unit tests green.
4. **Products list UI** — components + integration tests green.
5. **Cart store backend** — Signals service unit tests green.
6. **Cart UI (store backend)** — `CartComponent` + cart integration tests green for `store`.
7. **Cart machine backend** — XState machine unit tests green; integration tests green for `machine`.
8. **Cart redux backend** — NgRx unit tests green; integration tests green for `redux`.
9. **Shared UI** — `InfoBar`, `IconButton`, i18n wiring.
10. **Final verification** — full test suite green (`npm test` in `angular/`).

---

## React Migration Checklist

- [ ] Create `react/` directory
- [ ] Move all React app files into `react/`
- [ ] Update Vite/tsconfig paths
- [ ] Update Husky hooks for `react/` paths
- [ ] Update `.gitignore`
- [ ] Verify `cd react && npm install && npm test && npm run dev` works

---

## Angular Scaffold Checklist

- [ ] `ng new angular` (standalone, SCSS, no SSR)
- [ ] Add Vitest + `@analogjs/vitest-angular`
- [ ] Add `@testing-library/angular`, `@testing-library/jest-dom`, `@testing-library/user-event`
- [ ] Add `@ngx-translate/core`
- [ ] Add `xstate`, `@ngrx/store`, `@ngrx/effects`, `ngrx-store-localstorage`
- [ ] Configure path alias `@/` → `src/`
- [ ] Configure Vitest projects (unit / integration)
- [ ] Port all test files (failing)
- [ ] Duplicate static assets into `angular/src/data/`

---

## Out of Scope

- Root-level workspace or shared package (deferred until post-green)
- CI pipeline changes (can be added separately)
- Visual regression testing
- E2E tests (Playwright/Cypress)
- Angular SSR or deployment configuration

---

## Success Criteria

1. React app runs independently from `react/`.
2. Angular app runs independently from `angular/`.
3. All ~60 ported test scenarios pass in Angular (`npm test`).
4. Angular app matches React app behavior: products list, cart with optimistic updates/rollback, three swappable backends, i18n, persistence.
5. No git commits made during implementation unless explicitly requested.
