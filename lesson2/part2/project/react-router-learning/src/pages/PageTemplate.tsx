import { NavLink, Outlet, useLocation, useNavigation } from 'react-router';
import NavigationDetails from './NavigationDetails';

const PageTemplate = () => {
  const navigation = useNavigation();
  const location = useLocation();
  const isLoading =
    navigation.state === 'loading' && navigation.location.search.trim() === '';

  return (
    <div>
    <div>Old search string: {location.search}</div>
    <div>New search string: {navigation.location?.search}</div>
      <nav style={{ display: 'flex', justifyContent: 'space-evenly' }}>
        <NavLink
          to='/'
          className={({ isActive }) => (isActive ? 'active' : '')}
        >
          Home
          {navigation.location?.pathname === '/' && <span>...</span>}
        </NavLink>
        <NavLink
          to='/products/api-products'
          className={({ isActive }) => (isActive ? 'active' : '')}
          end
        >
          API Products
          {navigation.location?.pathname === '/products/api-products' &&
            navigation.location.search.trim() === '' && <span>...</span>}
        </NavLink>
        <NavLink
          to='/products/api-products/new'
          className={({ isActive }) => (isActive ? 'active' : '')}
          end
        >
          Create API Products
          {navigation.location?.pathname === '/products/api-products/new' && (
            <span>...</span>
          )}
        </NavLink>
        <NavLink
          to='/products'
          className={({ isActive }) => (isActive ? 'active' : '')}
          end
        >
          Products
          {navigation.location?.pathname === '/products' && <span>...</span>}
        </NavLink>
        <NavLink
          to='/products/new'
          className={({ isActive }) => (isActive ? 'active' : '')}
          end
        >
          Create Product
          {navigation.location?.pathname === '/products/new' && (
            <span>...</span>
          )}
        </NavLink>
        <NavLink
          to='/orders'
          className={({ isActive }) => (isActive ? 'active' : '')}
          end
        >
          Orders
          {navigation.location?.pathname === '/orders' && <span>...</span>}
        </NavLink>
      </nav>
      {isLoading && <p role='status'>Loading page...</p>}
      <Outlet />
      <NavigationDetails />
    </div>
  );
};

export default PageTemplate;
