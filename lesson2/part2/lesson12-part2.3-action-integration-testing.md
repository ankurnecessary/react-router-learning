# Exercise

Q1. Why are we mocking fetch() rather than mocking createProductAction() or useActionData()?

A1. Because ultimately it's the response of the fetch call that makes the difference. And createProductAction() and useActionData are also dependent on it.

## Feedback

`fetch()` is the external dependency that is why we mocked it. Mock external dependencies rather than the application logic you intend to verify.

Q2. Why do we use `mockResolvedValueOnce()` for an HTTP 503 failure but `mockRejectedValueOnce()` for a network failure?

A2. 
- understand this, we need to distinguish two different kinds of success and failure:
- Successful HTTP communication.
- Successful execution of the requested operation.
Suppose your server receives a request but cannot process it because its database is temporarily unavailable.

It returns HTTP 503.

From JavaScript's perspective, fetch() successfully communicated with the server and received a response. Therefore, the promise resolves.

```
const response = await fetch(url);

console.log(response.status); // 503
console.log(response.ok);     // false
```


But suppose your internet connection is disconnected. No HTTP response is received.

In this case, fetch() rejects its promise.

```
mockFetch.mockResolvedValueOnce(
  Response.json(product, { status: 201 })
);
```

```
mockFetch.mockResolvedValueOnce(
  new Response(null, { status: 503 })
);
```

```
mockFetch.mockRejectedValueOnce(
  new TypeError('Failed to fetch')
);
```

The important thing to remember is that fetch() does not reject its promise simply because the server returns an unsuccessful HTTP status code.

This is why we explicitly check response.ok in our loaders and actions.

Q3. Suppose the validation error is displayed correctly, but the following assertion fails:

```
expect(mockFetch).not.toHaveBeenCalled();
```

What does that tell us about our action implementation?

A3. It shows that fetch call is firing up even when there are form validation errors. Which is a bug to address.

Q4. Why would the following assertion be insufficient to verify successful product creation?

```
expect(mockFetch).toHaveBeenCalledTimes(1);
```

A4. Because it just tells that attempt has been made to save the product but it doesn't say that the attempt was successful.

## products-action.test.tsx

```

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

type ProductFormValues = {
  title: string;
  price: string;
  description: string;
};

/**
 * To fill product form to create a product
 * @param user ReturnType<typeof userEvent.setup>
 * @param values ProductFormValues
 */
const fillProductForm = async (
  user: ReturnType<typeof userEvent.setup>,
  values: ProductFormValues,
) => {
  // Type 'Wireless Keyboard' in title field
  await user.type(await screen.findByLabelText('Title'), values.title);

  // Type '99.99' in price field
  await user.type(screen.getByLabelText('Price'), values.price);

  // Type 'Mechanical wireless keyboard' in description
  await user.type(screen.getByLabelText('Description'), values.description);
};

const inputValues: ProductFormValues = {
  title: 'Wireless Keyboard',
  price: '99.99',
  description: 'Mechanical wireless keyboard',
};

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

  it.each(['0', '-1'])(
    'should display validation error message for price="%s"',
    async (invalidPrice) => {
      const user = userEvent.setup();

      // render create product form
      const route = renderRoute(['/products/api-products/new']);

      await fillProductForm(user, {
        ...inputValues,
        price: invalidPrice,
      });

      // click 'create product' button
      await user.click(screen.getByRole('button', { name: /create product/i }));

      // expect validation message 'Enter a valid price greater than 0' in the document
      expect(
        await screen.findByText('Enter a valid price greater than 0'),
      ).toBeInTheDocument();

      expect(screen.getByLabelText('Price')).toHaveAttribute(
        'aria-invalid',
        'true',
      );

      expect(screen.getByLabelText('Price')).toHaveAttribute(
        'aria-describedby',
        'price-error',
      );

      // expect title remain as is
      expect(screen.getByLabelText('Title')).toHaveValue(inputValues.title);

      // expect description remain as is
      expect(screen.getByLabelText('Description')).toHaveValue(
        inputValues.description,
      );

      // fetch() is not called
      expect(mockFetch).not.toHaveBeenCalled();

      // route will stay on '/products/api-products/new'
      expect(route.state.location.pathname).toBe('/products/api-products/new');
    },
  );

  it('should create a product when valid data is submitted', async () => {
    const user = userEvent.setup();

    const mockCreatedProduct = {
      id: 195,
      title: 'Wireless Keyboard',
      price: 99.99,
      description: 'Mechanical wireless keyboard',
    };

    // Impersonating fake successfull fetch request's response
    mockFetch.mockResolvedValueOnce(
      Response.json(mockCreatedProduct, {
        status: 201,
      }),
    );

    // load /products/api-products/new
    const route = renderRoute(['/products/api-products/new']);

    await fillProductForm(user, inputValues);

    // Click button with name 'Create product'
    await user.click(screen.getByRole('button', { name: /Create product/i }));

    // Expect text 'Submitted title: Wireless Keyboard' in doc
    expect(
      await screen.findByText(`Submitted title: ${mockCreatedProduct.title}`),
    ).toBeInTheDocument();

    // Expect text 'Submitted price: 99.99' in doc
    expect(
      screen.getByText(`Submitted price: ${mockCreatedProduct.price}`),
    ).toBeInTheDocument();

    // Expect fetch() has been called with certain values
    expect(mockFetch).toHaveBeenCalledTimes(1);

    // We can use between Alternative 1 and Alternative 2
    // Alternative 2 is better because JSON.stringify(...) needs the same order of keys in object in both places.

    //***START: Alternative 1***
    expect(mockFetch).toHaveBeenCalledWith(
      'https://dummyjson.com/products/add',
      expect.objectContaining({
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        /*body: JSON.stringify({ // This will also work
          title: 'Wireless Keyboard',
          price: 99.99,
          description: 'Mechanical wireless keyboard',
        }),*/
        signal: expect.any(AbortSignal),
      }),
    );
    //***END: Alternative 1***

    //***START: Alternative 2***
    const [url, options] = mockFetch.mock.calls[0];
    expect(url).toBe('https://dummyjson.com/products/add');
    expect(JSON.parse(options?.body as string)).toEqual({
      price: 99.99,
      title: 'Wireless Keyboard',
      description: 'Mechanical wireless keyboard',
    });
    //***END: Alternative 2***

    // User will stay on the same route
    expect(route.state.location.pathname).toBe('/products/api-products/new');
  });

  it('should load error boundary when server error takes place', async () => {
    const user = userEvent.setup();

    // Impersonating fake server error
    mockFetch.mockResolvedValueOnce(
      Response.json(
        { message: 'Service unavailable' },
        {
          status: 503,
          statusText: 'Service unavailable',
        },
      ),
    );

    // load /products/api-products/new
    renderRoute(['/products/api-products/new']);

    await fillProductForm(user, inputValues);

    // Click button with name 'Create product'
    await user.click(screen.getByRole('button', { name: /Create product/i }));

    // Expect fetch() has been called with certain values
    expect(mockFetch).toHaveBeenCalledTimes(1);

    //***START: Alternative 2***
    const [url, options] = mockFetch.mock.calls[0];
    expect(url).toBe('https://dummyjson.com/products/add');
    expect(JSON.parse(options?.body as string)).toEqual({
      price: 99.99,
      title: 'Wireless Keyboard',
      description: 'Mechanical wireless keyboard',
    });
    //***END: Alternative 2***

    // Expect error message heading to be '503 Service unavailable'
    expect(
      await screen.findByRole('heading', {
        name: '503 Service unavailable',
      }),
    ).toBeInTheDocument();

    // Expect error message body to be 'Cannot create product'
    expect(screen.getByText('Cannot create product')).toBeInTheDocument();

    // Expect any <form /> not to be loaded on screen
    expect(screen.queryByRole('button', {name: /create product/i })).not.toBeInTheDocument();
  });

  it("should load error boundary with message 'Something went wrong' when network error takes place", async () => {
    const user = userEvent.setup();

    // Impersonating fake network error
    mockFetch.mockRejectedValueOnce(new TypeError('Failed to fetch'));

    // load /products/api-products/new
    renderRoute(['/products/api-products/new']);

    await fillProductForm(user, inputValues);

    // Click button with name 'Create product'
    await user.click(screen.getByRole('button', { name: /Create product/i }));

    // Expect fetch() has been called with certain values
    expect(mockFetch).toHaveBeenCalledTimes(1);

    //***START: Alternative 2***
    const [url, options] = mockFetch.mock.calls[0];
    expect(url).toBe('https://dummyjson.com/products/add');
    expect(JSON.parse(options?.body as string)).toEqual({
      price: 99.99,
      title: 'Wireless Keyboard',
      description: 'Mechanical wireless keyboard',
    });
    //***END: Alternative 2***

    // Expect error boundary to load certain heading with text
    expect(
      await screen.findByRole('heading', { name: 'Something went wrong!' }),
    ).toBeInTheDocument();

    // Expect any <form /> not to be loaded on screen
    expect(screen.queryByRole('button', {name: /create product/i})).not.toBeInTheDocument();
  });
});
```
