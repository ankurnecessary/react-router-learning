# Exercise

Q1. What is the fundamental difference between a route loader and a route action?

A1. Route loader fires up when we load a route but any action is fired when a mutation is linked with the action function of a route using <Form /> element and that form is submitted. When an action is fired, the loader linked to the same route will also fire after finishing up with action function.

### Feedback

Firstly, actions can be invoked through mechanisms other than Form:

- <Form method="post">
- useSubmit()
- fetcher.Form
- fetcher.submit()

Secondly, automatic revalidation is not restricted to the loader belonging to the route whose action was executed.

Consider this hypothetical route configuration:

```typescript
{
  path: 'products',
  Component: ProductsLayout,
  loader: categoriesLoader,
  children: [
    {
      path: 'new',
      Component: CreateApiProduct,
      loader: productDefaultsLoader,
      action: createProductAction,
    },
    {
      path: 'api-products',
      Component: ApiProducts,
      loader: productsLoader,
    },
  ],
}
```

If createProductAction is fired then productDefaultsLoader and categoriesLoader will also fire as a step of automatic revalidation.

Q2. What would happen if you replaced React Router's Form with an ordinary HTML form, without adding an onSubmit handler?

A2. When submitted, the browser sends an HTTP POST request to the current URL because no action attribute has been specified.

Q3. Why is the name attribute important when using request.formData()? Is the id attribute sufficient?

A3. name attribute provides the name of the key against which we see the value of the feild in request.formData(). id attribute cannot provide that.

Q4. What will useActionData() return before the user submits the form for the first time?

A4. undefined

Q5. If the price input has type="number" and the user enters 100, what data type will formData.get('price') return?

A5. string

Q6. Since your route action executes in the browser, would it be safe to use a Supabase service-role key inside it?

A6. No. It will be compromised in this way and anybody with that key can access our backend.

Share your implementation and answers when ready. We'll review them before moving on to the actual product creation API.

## createProductAction.ts

```typescript
import type { ActionFunctionArgs } from 'react-router';

export const createProductAction = async ({ request }: ActionFunctionArgs) => {
  const formData = await request.formData();

  const title = formData.get('title');
  const price = formData.get('price');
  const description = formData.get('description');

  return { title, price, description };
};
```

## CreateApiProduct.tsx

```tsx
import { Form, useActionData } from 'react-router';
import { createProductAction } from '../actions/createProductAction';

const CreateApiProduct = () => {
  const data = useActionData<typeof createProductAction>();
  return (
    <>
      <Form method='post'>
        <div>
          <label htmlFor='title'>Title</label>
          <input id='title' name='title' type='text' />
        </div>

        <div>
          <label htmlFor='price'>Price</label>
          <input id='price' name='price' type='number' />
        </div>

        <div>
          <label htmlFor='description'>Description</label>
          <textarea id='description' name='description' />
        </div>

        <button type='submit'>Create product</button>
      </Form>
      {data && (
        <>
          <p>Submitted title: {String(data.title)}</p>
          <p>Submitted price: {String(data.price)}</p>
          <p>Submitted description: {String(data.description)}</p>
        </>
      )}
    </>
  );
};

export default CreateApiProduct;
```

## productRoutes.ts

```typescript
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
import InitialLoadingPage from '../pages/InitialLoadingPage';
import { createProductAction } from '../actions/createProductAction';
import CreateApiProduct from '../pages/CreateApiProduct';

export const productRoutes: RouteObject = {
  path: 'products',
  Component: ProductsLayout,
  ErrorBoundary: ProductErrorPage,
  children: [
    { index: true, Component: Products },
    {
      path: 'api-products',
      Component: ApiProducts,
      loader: productsLoader,
      HydrateFallback: InitialLoadingPage,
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
