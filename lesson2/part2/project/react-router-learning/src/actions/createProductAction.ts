import type { ActionFunctionArgs } from 'react-router';

export const createProductAction = async ({ request }: ActionFunctionArgs) => {
  const formData = await request.formData();

  const title = formData.get('title');
  const price = formData.get('price');
  const description = formData.get('description');

  return { title, price, description };
};
