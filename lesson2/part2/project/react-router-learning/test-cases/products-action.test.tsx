import {
  createMemoryRouter,
  RouterProvider,
  type InitialEntry,
} from 'react-router';
import { routes } from '../src/routes/DataRoutes';
import { render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { userEvent } from '@testing-library/user-event';

const renderRoute = (initialEntries: InitialEntry[]) => {
  const router = createMemoryRouter(routes, { initialEntries });
  render(<RouterProvider router={router} />);
  return router;
};

const mockFetch = vi.fn<typeof fetch>();

beforeEach(() => {
  mockFetch.mockReset();
  vi.stubGlobal('fetch', mockFetch);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('CreateApiProduct', () => {
  it('should display validation errors when form is empty', async () => {
    const user = userEvent.setup();

    renderRoute(['/products/api-products/new']);

    // A button with name 'Create Product' is present
    expect(
      await screen.findByRole('button', { name: /Create Product/i }),
    ).toBeInTheDocument();

    // Click that button
    await user.click(screen.getByRole('button', { name: /Create Product/i }));

    // Check 'Product title is required' is present
    expect(
      await screen.findByText('Product title is required'),
    ).toBeInTheDocument();

    // Check aria-invalid attribute to be true for all the 3 form elements.
    expect(screen.getByLabelText('Title')).toHaveAttribute(
      'aria-invalid',
      'true',
    );

    // Title - aria-describedby='title-error'
    expect(screen.getByLabelText('Title')).toHaveAttribute(
      'aria-describedby',
      'title-error',
    );

    // Check 'Enter a valid price greater than 0' is present
    expect(
      screen.getByText('Enter a valid price greater than 0'),
    ).toBeInTheDocument();

    // Check aria-invalid attribute to be true for all the 3 form elements.
    expect(screen.getByLabelText('Price')).toHaveAttribute(
      'aria-invalid',
      'true',
    );

    // Price - aria-describedby='price-error'
    expect(screen.getByLabelText('Price')).toHaveAttribute(
      'aria-describedby',
      'price-error',
    );

    // Check 'Product description is required' is present.
    expect(
      screen.getByText('Product description is required'),
    ).toBeInTheDocument();

    // Check aria-invalid attribute to be true for all the 3 form elements.
    expect(screen.getByLabelText('Description')).toHaveAttribute(
      'aria-invalid',
      'true',
    );

    // Description - aria-describedby='description-error'
    expect(screen.getByLabelText('Description')).toHaveAttribute(
      'aria-describedby',
      'description-error',
    );

    // fetch() should  not be called
    expect(mockFetch).not.toHaveBeenCalled();
  });
});
