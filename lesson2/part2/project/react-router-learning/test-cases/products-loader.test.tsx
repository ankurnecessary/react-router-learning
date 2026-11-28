import {
  createMemoryRouter,
  RouterProvider,
  type InitialEntry,
} from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { routes } from '../src/routes/DataRoutes';
import { render, screen } from '@testing-library/react';
import { mockProductsFetch } from './mocks/mockProductsFetch';
import { userEvent } from '@testing-library/user-event';

const renderRoute = (initialEntries: InitialEntry[]) => {
  const router = createMemoryRouter(routes, { initialEntries });
  render(<RouterProvider router={router} />);
  return router;
};

beforeEach(() => {
  mockProductsFetch.mockClear();

  vi.stubGlobal('fetch', mockProductsFetch);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('ApiProducts', () => {
  it('should load product list via /products/api-products?page=1', async () => {
    const mockData: ProductsResponse = {
      products: [
        {
          id: 1,
          title: 'Test Product 1',
          price: 100,
          thumbnail: 'product-1.jpg',
        },
        {
          id: 2,
          title: 'Test Product 2',
          price: 200,
          thumbnail: 'product-2.jpg',
        },
      ],
      total: 20,
      skip: 0,
      limit: 10,
    };

    const fetchMock = vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify(mockData), {
        status: 200,
        headers: { 'Content-type': 'application/json' },
      }),
    );

    renderRoute(['/products/api-products?page=1']);

    expect(await screen.findByText('Test Product 1')).toBeInTheDocument();
    expect(screen.getByText('Test Product 2')).toBeInTheDocument();

    expect(fetchMock).toHaveBeenCalledWith(
      `https://dummyjson.com/products?limit=10&skip=0`,
      expect.objectContaining({
        signal: expect.any(AbortSignal),
      }),
    );

    expect(screen.getByRole('button', { name: 'Previous' })).toBeDisabled();
  });
});
