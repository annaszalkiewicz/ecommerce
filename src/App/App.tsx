import type { ComponentType, ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { ProductsList } from '@/features/productsList';
import { Cart, CartMachineProvider, CartReduxProvider, getCartBackend } from '@/features/cart';
import type { CartBackend } from '@/features/cart/cart.config';
import styles from './App.module.scss';

const cartProviderByBackend = {
    store: CartMachineProvider,
    machine: CartMachineProvider,
    redux: CartReduxProvider,
} satisfies Record<CartBackend, ComponentType<{ children: ReactNode }>>;

const CartProvider = cartProviderByBackend[getCartBackend()];

const AppContent = () => {
    const { t } = useTranslation();

    return (
        <div className={styles.app}>
            <header className={styles.header}>
                <h1 className={styles.title}>{t('title')}</h1>
            </header>
            <main className={styles.main}>
                <section className={styles.products}>
                    <ProductsList />
                </section>
                <aside className={styles.sidebar}>
                    <Cart />
                </aside>
            </main>
        </div>
    );
};

export const App = () => (
    <CartProvider>
        <AppContent />
    </CartProvider>
);
