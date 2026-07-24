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
