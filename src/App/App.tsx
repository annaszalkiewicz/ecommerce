import { lazy, Suspense, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { ProductsList } from '@/features/productsList';
import { Cart } from '@/features/cart/components';
import { getCartBackend } from '@/features/cart/cart.config';
import { CartMachineProvider } from '@/features/cart/machine/cart.context';
import styles from './App.module.scss';

const LazyCartReduxProvider = lazy(async () => {
    const { CartReduxProvider } = await import('@/features/cart/redux/cart.provider');

    return { default: CartReduxProvider };
});

const CartProvider = ({ children }: { children: ReactNode }) => {
    if (getCartBackend() === 'redux') {
        return (
            <Suspense fallback={null}>
                <LazyCartReduxProvider>{children}</LazyCartReduxProvider>
            </Suspense>
        );
    }

    return <CartMachineProvider>{children}</CartMachineProvider>;
};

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
