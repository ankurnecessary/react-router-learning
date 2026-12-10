import { useLoaderData, useNavigation, useSearchParams } from 'react-router';
import type ProductsLoader from '../loaders/productsLoader';

const ApiProducts = () => {
  const { products, page, limit, total } =
    useLoaderData<typeof ProductsLoader>();
  const [, setSearchParams] = useSearchParams();
  const navigation = useNavigation();

  const isLoading = navigation.state === 'loading';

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
      <button
        disabled={page <= 1 || isLoading}
        onClick={() => changePage(page - 1)}
      >
        Previous
      </button>
      <span style={{ padding: '20px' }}>Page {page}</span>
      <button
        disabled={isNextButtonDisabled || isLoading}
        onClick={() => changePage(page + 1)}
      >
        Next
      </button>
      <ul aria-busy={isLoading} style={{ opacity: isLoading ? 0.5 : 1 }}>
        {products.map((product) => (
          <li key={product.id}>{product.title}</li>
        ))}
      </ul>
    </>
  );
};

export default ApiProducts;
