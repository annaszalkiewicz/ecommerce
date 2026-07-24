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
