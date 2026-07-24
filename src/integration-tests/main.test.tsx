import { beforeEach, describe, expect, it, vi } from 'vitest';
import { screen, waitFor } from '@testing-library/react';
import * as helpers from '@/data/helpers';
import { productsListProduct } from '@/features/productsList/integration-tests/fixtures';
import { setupIntegrationTest } from '@/test/helpers/renderApp';

vi.mock('@/data/helpers', () => ({
    addToCart: vi.fn(),
    removeFromCart: vi.fn(),
    fetchProductsList: vi.fn(),
}));

const mockedFetchProductsList = vi.mocked(helpers.fetchProductsList);

describe('main bootstrap', () => {
    beforeEach(async () => {
        await setupIntegrationTest();
        document.body.innerHTML = '<div id="root"></div>';
        mockedFetchProductsList.mockResolvedValue([productsListProduct]);
    });

    it('renders the app when main.tsx is imported', async () => {
        await import('@/main');

        await waitFor(() => {
            expect(
                screen.getByRole('heading', { name: 'Your Stationery Store' })
            ).toBeInTheDocument();
        });
    });
});
