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
