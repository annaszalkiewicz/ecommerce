import type { ReactNode } from 'react';
import { Provider } from 'react-redux';
import { PersistGate } from 'redux-persist/integration/react';
import { persistor, store } from './cart.store';

interface CartReduxProviderProps {
    children: ReactNode;
}

export const CartReduxProvider = ({ children }: CartReduxProviderProps) => (
    <Provider store={store}>
        <PersistGate loading={null} persistor={persistor}>
            {children}
        </PersistGate>
    </Provider>
);
