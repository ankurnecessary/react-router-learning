import type { Product } from '../../src/types/product';

export const mockProducts: Product[] = Array.from({ length: 25 }, (_, i) => {
  return {
    id: i + 1,
    title: `Product ${i + 1}`,
    price: (i + 1) * 100,
    thumbnail: `https://example.com/product-${i + 1}.jpg`,
  };
});
