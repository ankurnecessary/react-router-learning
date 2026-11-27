import { useLoaderData, useSearchParams } from 'react-router';
import type ProductsLoader from '../loaders/productsLoader';

const ApiProducts = () => {
  const { products, page, limit, total } =
    useLoaderData<typeof ProductsLoader>();
  const [, setSearchParams] = useSearchParams();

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
      <button disabled={page <= 1} onClick={() => changePage(page - 1)}>
        Previous
      </button>
      <span style={{ padding: '20px' }}>Page {page}</span>
      <button
        disabled={isNextButtonDisabled}
        onClick={() => changePage(page + 1)}
      >
        Next
      </button>
      <ul>
        {products.map((product) => (
          <li key={product.id}>{product.title}</li>
        ))}
      </ul>
    </>
  );
};

export default ApiProducts;
