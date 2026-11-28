import { vi } from 'vitest';
import { mockProducts } from './products';

export const mockProductsFetch = vi.fn(
  async (input: RequestInfo | URL): Promise<Response> => {
    const url = new URL(input instanceof Request ? input.url : input);

    const limit = Number(url.searchParams.get('limit') ?? '10');

    const skip = Number(url.searchParams.get('skip') ?? '0');

    const products = mockProducts.slice(skip, skip + limit);

    return Response.json({
      products,
      skip,
      limit,
      total: mockProducts.length,
    });
  },
);
