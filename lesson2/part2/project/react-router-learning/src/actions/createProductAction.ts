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
