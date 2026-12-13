# Exercise

Q1. What are the three possible values of navigation.state? Explain when each occurs.

A1. idle, submitting and loading are the 3 possible values.
idle - occurs when state is not submitting or loading. So, when router is not doing anything, we say it's state is idle.
submitting - When actions handle the submissions of the forms. While the exection of action function the state is submitting.
loading - When a page is getting loaded via a link click or after form submission via action function is through, routing state is loading.

Q2. Suppose you navigate from /orders to /products/api-products, and productsLoader takes five seconds to complete.

During those five seconds, what will the following return?

```
useLocation().pathname;
```

```
useNavigation().location?.pathname;
```

```
useNavigation().state;
```

A2. useLocation().pathname - current route in addressbar - /orders
useNavigation().location?.pathname - Next route to be loaded - /products/api-products
useNavigation().state - loading

Q3. Why should we put a global navigation loading indicator inside PageTemplate rather than inside ApiProducts?

A3. PageTemplate remains mounted during navigation, whereas ApiProducts will normally mount only after its awaited loader completes.If you put the loading indicator inside ApiProducts, it cannot render during that initial navigation because the component itself has not mounted.

Q4. What is the fundamental difference between HydrateFallback and a loading indicator implemented using useNavigation()?

A4. HydrateFallback works on browser refresh but useNavigation() works when we navigate between the pages of the application.

### Feedback

HydrateFallback is not restricted to browser refreshes. It can also be displayed when:

- Opening an application URL directly.
- Initially mounting a Data Router with pending loader data.
- Initializing a memory router in an integration test.

The distinction is initial router loading versus subsequent navigation.

Q5. What is the potential problem with the following implementation?

```
<button
  disabled={navigation.state === 'submitting'}
>
  Create product
</button>
```

A5. Button will not stay disabled during loading state. So if a user clicks this button during loading state then it may fire a new submission.
disabled={navigation.state === 'submitting' || navigation.state === 'loading'} will be better.

OR

disabled={navigation.state !== 'idle'} will be better.

Q6. When changing the page using setSearchParams(), why does navigation.state become loading even though we are not navigating to a different pathname?

A6. setSearchParams() fires up the loader function of the route which changes navigation.state to loading.

Q7. Why does a loading indicator inside ApiProducts work during pagination but not during initial client-side navigation from Orders to API Products?

A7. First of all we have set the loading indication on ApiProducts in form of disabled buttons and by decreasing the opacity of the list. When we paginate between the pages on ApiProducts, list was already loaded. So we can see the UI differences. But in case of navigation from Orders to API products we don't have that list visible, that is the reason that loading indicator inside ApiProducts is not visible.

Q8. Suppose a payment request succeeds on the backend, but the frontend encounters a network error. When retrying the same payment, should the frontend generate a new idempotency key or reuse the original one? Why?

A8. It should use the existing idempotency key because it will help backend to identify that this request is an old request and not the new one.

### Feedback

Changing search parameters is itself a navigation, even when the pathname remains unchanged.

Applicable loaders normally revalidate as a consequence of that navigation. They are not unconditionally invoked directly by setSearchParams().

Q7. What is the difference between isActive and isPending in a NavLink?

A7. isActive helps in putting a className to show that route against this link is active.
isPending shows that loading of the route linked to a link is still in pending state. Again we can link a className using isPending.

## src/actions/createProductAction.ts

```

import { data, type ActionFunctionArgs } from 'react-router';

export const createProductAction = async ({ request }: ActionFunctionArgs) => {
  const formData = await request.formData();

  const title = String(formData.get('title') ?? '').trim();

  const rawPrice = String(formData.get('price') ?? '').trim();

  const price = Number(rawPrice);

  const description = String(formData.get('description') ?? '').trim();

  const errors: { title?: string; price?: string; description?: string } = {};

  if (!title) {
    errors.title = 'Product title is required';
  }

  if (!rawPrice || !Number.isFinite(price) || price <= 0) {
    errors.price = 'Enter a valid price greater than 0';
  }

  if (!description) {
    errors.description = 'Product description is required';
  }

  if (Object.keys(errors).length > 0) {
    // used `data(...)` because it will not fire up the parent route loaders
    return data({ success: false as const, errors }, { status: 400 });
  }

  const response = await fetch(
    'https://dummyjson.com/products/add?delay=3000',
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        title,
        price,
        description,
      }),
      signal: request.signal,
    },
  );

  // Trying to induce error to test the error state
  // const response = new Response(JSON.stringify('Server error'), {
  //   status: 503,
  //   statusText: 'Server broken'
  // })

  if (!response.ok) {
    throw new Response('Cannot create product', {
      status: response.status,
      statusText: response.statusText,
    });
  }

  const product: {
    id: number;
    title: string;
    price: number;
    description: string;
  } = await response.json();

  return { success: true as const, product };
};
```

## src/loaders/productsLoader.ts

```

import type { LoaderFunctionArgs } from 'react-router';
import type { ProductsLoaderData, ProductsResponse } from '../types/product';
import parsePage from '../utils/parsePage';

const productsLoader = async ({
  request,
}: LoaderFunctionArgs): Promise<ProductsLoaderData> => {
  const limit = 10;

  const url = new URL(request.url);
  const page = parsePage(url.searchParams.get('page'));
  const skip = (page - 1) * limit;

  const response = await fetch(
    `https://dummyjson.com/products?limit=${limit}&skip=${skip}&delay=3000`,
    {
      signal: request.signal,
    },
  );

  if (!response.ok) {
    throw new Response('Cannot fetch products', {
      status: response.status,
      statusText: response.statusText,
    });
  }

  const data: ProductsResponse = await response.json();
  return {
    ...data,
    limit,
    page,
  };
};

export default productsLoader;
```

## src/pages/ApiProducts.tsx

```

import { useLoaderData, useNavigation, useSearchParams } from 'react-router';
import type ProductsLoader from '../loaders/productsLoader';

const ApiProducts = () => {
  const { products, page, limit, total } =
    useLoaderData<typeof ProductsLoader>();
  const [, setSearchParams] = useSearchParams();
  const navigation = useNavigation();

  const isLoading = navigation.state === 'loading';

  const changePage = (page: number) => {
    setSearchParams((prev) => {
      prev.set('page', page.toString());
      return prev;
    });
  };

  // For pagination
  const totalPages = Math.ceil(total / limit);
  const isNextButtonDisabled = page >= totalPages;

  return (
    <>
      <h1>API Products</h1>
      <button
        disabled={page <= 1 || isLoading}
        onClick={() => changePage(page - 1)}
      >
        Previous
      </button>
      <span style={{ padding: '20px' }}>Page {page}</span>
      <button
        disabled={isNextButtonDisabled || isLoading}
        onClick={() => changePage(page + 1)}
      >
        Next
      </button>
      <ul aria-busy={isLoading} style={{ opacity: isLoading ? 0.5 : 1 }}>
        {products.map((product) => (
          <li key={product.id}>{product.title}</li>
        ))}
      </ul>
    </>
  );
};

export default ApiProducts;
```

## src/pages/CreateApiProduct.tsx

```

import { Form, useActionData, useNavigation } from 'react-router';
import type { createProductAction } from '../actions/createProductAction';

const CreateApiProduct = () => {
  const data = useActionData<typeof createProductAction>();
  const navigation = useNavigation();

  const errors = data?.success === false ? data.errors : undefined;

  const isBusy = navigation.state !== 'idle';

  return (
    <>
      <Form method='post' noValidate>
        <div>
          <label htmlFor='title'>Title</label>
          <input
            id='title'
            name='title'
            type='text'
            aria-invalid={Boolean(errors?.title)}
            aria-describedby={errors?.title ? 'title-error' : undefined}
          />
          {errors?.title && (
            <p id='title-error' role='alert' style={{ color: 'red' }}>
              {errors.title}
            </p>
          )}
        </div>

        <div>
          <label htmlFor='price'>Price</label>
          <input
            id='price'
            name='price'
            type='number'
            min='0.01'
            step='0.01'
            aria-invalid={Boolean(errors?.price)}
            aria-describedby={errors?.price ? 'price-error' : undefined}
          />
          {errors?.price && (
            <p id='price-error' role='alert' style={{ color: 'red' }}>
              {errors.price}
            </p>
          )}
        </div>

        <div>
          <label htmlFor='description'>Description</label>
          <textarea
            id='description'
            name='description'
            aria-invalid={Boolean(errors?.description)}
            aria-describedby={
              errors?.description ? 'description-error' : undefined
            }
          />
          {errors?.description && (
            <p id='description-error' role='alert' style={{ color: 'red' }}>
              {errors.description}
            </p>
          )}
        </div>

        <button type='submit' disabled={isBusy}>
          {navigation.state === 'submitting'
            ? 'Creating product...'
            : navigation.state === 'loading'
              ? 'Finishing...'
              : 'Create product'}
        </button>
      </Form>
      {data?.success === true && (
        <div
          role='status'
          style={{ color: 'green', border: '4px solid green' }}
        >
          <p>Product created sucessfully</p>
          <p>Submitted title: {String(data.product.title)}</p>
          <p>Submitted price: {String(data.product.price)}</p>
          <p>Submitted description: {String(data.product.description)}</p>
        </div>
      )}
    </>
  );
};

export default CreateApiProduct;
```

## src/routes/DataRoutes.tsx

```

import { type RouteObject } from 'react-router';
import Home from '../pages/Home';
import SearchProducts from '../pages/SearchProducts';
import LocationDetails from '../pages/LocationDetails';
import OfferDetails from '../pages/OfferDetails';
import FileViewer from '../pages/FileViewer';
import NotFound from '../pages/NotFound';
import AppErrorPage from '../pages/errors/AppErrorPage';
import { productRoutes } from './productRoutes';
import { orderRoutes } from './orderRoutes';
import { legacyRoutes } from './legacyRoutes';
import InitialLoadingPage from '../pages/InitialLoadingPage';
import DataPageTemplate from '../pages/DataPageTemplate';

export const routes: RouteObject[] = [
  {
    Component: DataPageTemplate,
    ErrorBoundary: AppErrorPage,
    HydrateFallback: InitialLoadingPage,
    children: [
      { path: '/', Component: Home },
      productRoutes,
      ...orderRoutes,
      ...legacyRoutes,
      { path: 'search-products', Component: SearchProducts },
      { path: 'location-details', Component: LocationDetails },
      { path: 'offers/:offerId', Component: OfferDetails },
      { path: 'files/*', Component: FileViewer },
      { path: '*', Component: NotFound },
    ],
  },
];
```

## src/routes/productRoutes.ts

```

import type { RouteObject } from 'react-router';
import { productErrorDemoLoader } from '../loaders/productErrorDemoLoader';
import productsLoader from '../loaders/productsLoader';
import ApiProducts from '../pages/ApiProducts';
import CreateProduct from '../pages/CreateProduct';
import ProductErrorPage from '../pages/errors/ProductErrorPage';
import ProductDetails from '../pages/ProductDetails';
import ProductEdit from '../pages/ProductEdit';
import ProductErrorDemo from '../pages/ProductErrorDemo';
import Products from '../pages/Products';
import ProductsLayout from '../pages/ProductsLayout';
import RenderErrorDemo from '../pages/RenderErrorDemo';
import { createProductAction } from '../actions/createProductAction';
import CreateApiProduct from '../pages/CreateApiProduct';
import InitialLoadingPage from '../pages/InitialLoadingPage';

export const productRoutes: RouteObject = {
  path: 'products',
  Component: ProductsLayout,
  HydrateFallback: InitialLoadingPage,
  ErrorBoundary: ProductErrorPage,
  children: [
    { index: true, Component: Products },
    {
      path: 'api-products',
      Component: ApiProducts,
      loader: productsLoader,
    },
    {
      path: 'api-products/new',
      Component: CreateApiProduct,
      action: createProductAction,
    },
    { path: 'new', Component: CreateProduct },
    { path: ':productId', Component: ProductDetails },
    { path: ':productId/edit', Component: ProductEdit },
    { path: 'render-error-demo', Component: RenderErrorDemo },
    {
      path: 'error-demo',
      Component: ProductErrorDemo,
      loader: productErrorDemoLoader,
    },
  ],
};
```
