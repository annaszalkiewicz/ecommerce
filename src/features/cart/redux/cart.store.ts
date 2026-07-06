import { configureStore } from '@reduxjs/toolkit';
import {
    FLUSH,
    PAUSE,
    PERSIST,
    PURGE,
    REGISTER,
    REHYDRATE,
    persistReducer,
    persistStore,
} from 'redux-persist';
import { cartReducer, reset } from './cart.slice';
import { cartPersistenceStorage } from './cart.persistence.storage';

const persistConfig = {
    key: 'cart',
    storage: cartPersistenceStorage,
    whitelist: ['cartItems'],
};

const persistedReducer = persistReducer(persistConfig, cartReducer);

export const store = configureStore({
    reducer: {
        cart: persistedReducer,
    },
    middleware: (getDefaultMiddleware) =>
        getDefaultMiddleware({
            serializableCheck: {
                ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER],
                ignoredPaths: ['cart.error'],
            },
        }),
    devTools: { name: 'CartStore' },
});

export const persistor = Object.assign(persistStore(store), {
    rehydrate: async () => {
        const stored = await cartPersistenceStorage.getItem('persist:cart');
        const payload = stored ? JSON.parse(stored) : undefined;

        store.dispatch({
            type: REHYDRATE,
            key: 'cart',
            payload,
        });
    },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

export const resetReduxCartStore = () => {
    store.dispatch(reset());
};
