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

  return { success: true as const, product: { title, price, description } };
};
