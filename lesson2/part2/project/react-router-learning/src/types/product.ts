export type Product = {
  id: number;
  title: string;
  price: number;
  thumbnail: string;
};

export type ProductsResponse = {
  products: Product[];
  total: number;
  skip: number;
  limit: number;
};

export type ProductsLoaderData = ProductsResponse & { page: number };
