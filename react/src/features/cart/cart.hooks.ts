import type { CartActions, CartItem, CartStatus } from '@/types';
import { getCartBackend, type CartBackend } from './cart.config';
import {
    useStoreCartActions,
    useStoreCartError,
    useStoreCartItems,
    useStoreCartStatus,
} from './store/cart.selectors';
import {
    useMachineCartActions,
    useMachineCartError,
    useMachineCartItems,
    useMachineCartStatus,
} from './machine/cart.context';
import {
    useReduxCartActions,
    useReduxCartError,
    useReduxCartItems,
    useReduxCartStatus,
} from './redux/cart.selectors';

interface CartHooks {
    useCartItems: () => CartItem[];
    useCartStatus: () => CartStatus;
    useCartError: () => Error | undefined;
    useCartActions: () => CartActions;
}

const cartHooksByBackend = {
    store: {
        useCartItems: useStoreCartItems,
        useCartStatus: useStoreCartStatus,
        useCartError: useStoreCartError,
        useCartActions: useStoreCartActions,
    },
    machine: {
        useCartItems: useMachineCartItems,
        useCartStatus: useMachineCartStatus,
        useCartError: useMachineCartError,
        useCartActions: useMachineCartActions,
    },
    redux: {
        useCartItems: useReduxCartItems,
        useCartStatus: useReduxCartStatus,
        useCartError: useReduxCartError,
        useCartActions: useReduxCartActions,
    },
} satisfies Record<CartBackend, CartHooks>;

const hooks = cartHooksByBackend[getCartBackend()];

/**
 * Public cart hooks. They transparently delegate to whichever backend is
 * selected in `cart.config.ts`. Components never know (or care) which
 * implementation backs the data.
 *
 * Backend is resolved once at module load (config constant or build-time env),
 * so each export is a stable hook — no conditional hook calls at render time.
 */
export const useCartItems = hooks.useCartItems;
export const useCartStatus = hooks.useCartStatus;
export const useCartError = hooks.useCartError;
export const useCartActions = hooks.useCartActions;
