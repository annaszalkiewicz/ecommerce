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
