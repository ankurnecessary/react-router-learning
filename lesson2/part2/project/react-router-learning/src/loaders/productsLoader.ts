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
