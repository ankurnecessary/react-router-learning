# Exercise

Q1. Why should we return validation errors rather than throw them to an error boundary?

A1. Because in this way user will not loose it's already entered values in the form but see the validation errors. But if we load error boundary instead, then user will loose it's entered values in form field.

Q2. What is the difference between the following two statements?

```TypeScript
return data({ errors }, { status: 400 });
```

```TypeScript
trow new Response('Invalid input', { status: 400 });
```

A2. data(.., {status: 400}) will not revalidate any of the loader associated with current or any of the parent routes but still the first argument of data(..) will be available in the component via useActionData() hook.

But when you use throw new Response(...), it will load the nearest error boundary. Revalidation doesn't take place at all.

Q3. Why do we check rawPrice separately instead of simply using Number(formData.get('price'))?

A3. Consider the following:

```
Number('');       // 0
Number('   ');    // 0
Number(null);     // 0
Number('0');      // 0
Number('abc');    // NaN
Number('99.99');  // 99.99
```

JavaScript converts an empty string, whitespace and null into zero.

Once you've converted the value, you can no longer distinguish between a missing price and a deliberately entered zero.

Now consider your validation:

```
if (
  !rawPrice ||
  !Number.isFinite(price) ||
  price <= 0
) {
  errors.price = 'Enter a valid price greater than 0';
}
```

Each condition has a separate responsibility.

| Condition               | Purpose                            |
| ----------------------- | ---------------------------------- |
| !rawPrice               | Reject missing or empty input      |
| !Number.isFinite(price) | Reject NaN, Infinity and -Infinity |
| price <= 0              | Reject zero and negative prices    |

Because you already reject prices less than or equal to zero, the !rawPrice condition is technically redundant here.

This would also satisfy your current validation requirements:

```
if (!Number.isFinite(price) || price <= 0) {
  errors.price = 'Enter a valid price greater than 0';
}
```

But suppose we wanted to allow free products with a price of zero.

```
if (!Number.isFinite(price) || price < 0) {
  errors.price = 'Enter a valid price';
}
```

Now an empty input would incorrectly pass validation because Number('') is 0.

That is when checking rawPrice becomes essential.

Q4. What advantage does success: true as const provide when consuming action data in TypeScript?

A4. It gives us the benefits of discriminated unions. If we have a variable `obj` that can have 2 possible values:

```
1. {success: true, data: {}}
2. {success: false, error{}}
```

Currently, type of {success} is boolean but when we say {success: ... as const}, {success} type will change to the value of success.Now when we consume `obj` in the following way:

```
if(obj.success === true){
    return obj....
}
```

Here in return statement we will see `data` as the only available option after `obj.` and in case of `false` only `obj.error`

Q5. If the action successfully creates a product using DummyJSON, why won't the newly created product appear in a subsequent GET request?

A5. Because DummyJSON just behaves in a way that it has created product successfully but actually it doesn't add any product to it's existing list.

Q6. In your current route configuration, will submitting the form on /products/api-products/new automatically execute productsLoader while remaining on the creation page? Why?

A6. My current route configuration looks like below:

```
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

No, `productsLoader` will not execute when we submit the form at /products/api-products/new because products/api-products is not actually a parent route of /products/api-products/new in route configuration. But if it would have been a parent of products/api-products/new then it would have fired. It is currently a sibling route.

## createProductAction.ts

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
    return data({ success: false as const, errors }, { status: 400 });
  }

  const response = await fetch('https://dummyjson.com/products/add', {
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
  });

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

## CreateApiProduct.tsx

```
import { Form, useActionData } from 'react-router';
import type { createProductAction } from '../actions/createProductAction';

const CreateApiProduct = () => {
  const data = useActionData<typeof createProductAction>();

  const errors = data?.success === false ? data.errors : undefined;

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

        <button type='submit'>Create product</button>
      </Form>
      {data?.success === true && (
        <div role='status' style={{color: 'green', border: '4px solid green'}}>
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
