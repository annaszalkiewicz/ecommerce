import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, screen, waitFor } from '@testing-library/react';
import * as helpers from '@/data/helpers';
import { renderApp, setupIntegrationTest } from '@/test/helpers/renderApp';
import {
    productsListFetchError,
    productsListProduct,
    productsListProductBrokenImage,
} from './fixtures';

vi.mock('@/data/helpers', () => ({
    addToCart: vi.fn(),
    fetchProductsList: vi.fn(),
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

    it('shows a placeholder when the product image fails to load', async () => {
        mockedFetchProductsList.mockResolvedValue([productsListProductBrokenImage]);

        await renderApp();

        await waitFor(() => {
            expect(
                screen.getByRole('heading', { name: productsListProductBrokenImage.name })
            ).toBeInTheDocument();
        });

        const img = screen.getByRole('img', { name: productsListProductBrokenImage.name });
        fireEvent.error(img);

        expect(img).not.toHaveAttribute('src', productsListProductBrokenImage.imgUrl);
        expect(img.getAttribute('src')).toMatch(/^data:image\/svg\+xml/);
    });

    it('shows fetch error when the products request rejects a non-Error value', async () => {
        mockedFetchProductsList.mockRejectedValue('timeout');

        await renderApp();

        await waitFor(() => {
            expect(screen.getByRole('alert')).toHaveTextContent('Failed to load products: timeout');
        });
    });
});
