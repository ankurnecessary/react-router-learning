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
    renderRoute(['/products/api-products?page=1']);

    expect(await screen.findByText('Product 1')).toBeInTheDocument();
    expect(screen.getByText('Product 2')).toBeInTheDocument();

    expect(mockProductsFetch).toHaveBeenCalledWith(
      `https://dummyjson.com/products?limit=10&skip=0&delay=3000`,
      expect.objectContaining({
        signal: expect.any(AbortSignal),
      }),
    );

    expect(screen.getByRole('button', { name: 'Previous' })).toBeDisabled();
  });

  it('should load page 2 when next button is clicked on page 1', async () => {
    const user = userEvent.setup();
    const router = renderRoute(['/products/api-products?page=1']);

    expect(
      await screen.findByRole('button', { name: 'Next' }),
    ).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Next' }));

    expect(
      await screen.findByText('Product 11', { exact: true }),
    ).toBeInTheDocument();
    expect(screen.getByText('Product 20', { exact: true })).toBeInTheDocument();

    const { pathname, search } = router.state.location;
    expect(pathname + search).toBe('/products/api-products?page=2');

    expect(mockProductsFetch).toHaveBeenLastCalledWith(
      'https://dummyjson.com/products?limit=10&skip=10&delay=3000',
      expect.objectContaining({
        signal: expect.any(AbortSignal),
      }),
    );
  });

  it('should take control to page 1 when previous button is clicked on page 2', async () => {
    const user = userEvent.setup();
    const router = renderRoute(['/products/api-products?page=2']);

    expect(
      await screen.findByRole('button', { name: 'Previous' }),
    ).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Previous' }));

    expect(await screen.findByText('Product 1')).toBeInTheDocument();
    expect(screen.getByText('Product 10')).toBeInTheDocument();

    const { pathname, search } = router.state.location;
    expect(pathname + search).toBe('/products/api-products?page=1');

    expect(mockProductsFetch).toHaveBeenLastCalledWith(
      'https://dummyjson.com/products?limit=10&skip=0&delay=3000',
      expect.objectContaining({
        signal: expect.any(AbortSignal),
      }),
    );
  });

  it('should keep next button disabled on the last page', async () => {
    renderRoute(['/products/api-products?page=3']);

    expect(await screen.findByRole('button', { name: 'Next' })).toBeDisabled();
    expect(
      await screen.findByRole('button', { name: 'Previous' }),
    ).toBeEnabled();

    expect(screen.getByText('Product 21', { exact: true })).toBeInTheDocument();
    expect(screen.getByText('Product 25', { exact: true })).toBeInTheDocument();

    expect(screen.getAllByRole('listitem')).toHaveLength(5);

    expect(mockProductsFetch).toHaveBeenLastCalledWith(
      'https://dummyjson.com/products?limit=10&skip=20&delay=3000',
      expect.objectContaining({
        signal: expect.any(AbortSignal),
      }),
    );
  });

  it.each(['0', '-1', 'abc', '1.5'])(
    'should fall back to page 1 for page=%s',
    async (invalidPage) => {
      renderRoute([`/products/api-products?page=${invalidPage}`]);

      expect(
        await screen.findByText('Product 1', { exact: true }),
      ).toBeInTheDocument();
      expect(
        screen.getByText('Product 10', { exact: true }),
      ).toBeInTheDocument();

      expect(screen.getByText('Page 1', { exact: true })).toBeInTheDocument();

      expect(screen.getByRole('button', { name: 'Previous' })).toBeDisabled();

      expect(mockProductsFetch).toHaveBeenLastCalledWith(
        'https://dummyjson.com/products?limit=10&skip=0&delay=3000',
        expect.objectContaining({
          signal: expect.any(AbortSignal),
        }),
      );
    },
  );
});
