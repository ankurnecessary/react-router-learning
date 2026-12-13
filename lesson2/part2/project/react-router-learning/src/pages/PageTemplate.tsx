import { NavLink, Outlet } from 'react-router';
import NavigationDetails from './NavigationDetails';
import type { ReactNode } from 'react';

type PageTemplateProps = {
  pendingUI: ReactNode;
};

const PageTemplate = ({ pendingUI }: PageTemplateProps) => {
  // const navigation = useNavigation();
  // const location = useLocation();
  // const isLoading =
  //   navigation.state === 'loading' && navigation.location.search.trim() === '';

  return (
    <>
      {/* <div>Old search string: {location.search}</div> */}
      {/* <div>New search string: {navigation.location?.search}</div> */}
      <nav style={{ display: 'flex', justifyContent: 'space-evenly' }}>
        <NavLink
          to='/'
          className={({ isActive, isPending }) =>
            isPending ? 'pending' : isActive ? 'active' : ''
          }
        >
          Home
          {/* {navigation.location?.pathname === '/' && <span>...</span>} */}
        </NavLink>
        <NavLink
          to='/products/api-products'
          className={({ isActive, isPending }) =>
            isPending ? 'pending' : isActive ? 'active' : ''
          }
          end
        >
          API Products
          {/*navigation.location?.pathname === '/products/api-products' &&
            navigation.location.search.trim() === '' && <span>...</span>*/}
        </NavLink>
        <NavLink
          to='/products/api-products/new'
          className={({ isActive, isPending }) =>
            isPending ? 'pending' : isActive ? 'active' : ''
          }
          end
        >
          Create API Products
          {/*navigation.location?.pathname === '/products/api-products/new' && (
            <span>...</span>
          )*/}
        </NavLink>
        <NavLink
          to='/products'
          className={({ isActive, isPending }) =>
            isPending ? 'pending' : isActive ? 'active' : ''
          }
          end
        >
          Products
          {/*navigation.location?.pathname === '/products' && <span>...</span>*/}
        </NavLink>
        <NavLink
          to='/products/new'
          className={({ isActive, isPending }) =>
            isPending ? 'pending' : isActive ? 'active' : ''
          }
          end
        >
          Create Product
          {/*navigation.location?.pathname === '/products/new' && (
            <span>...</span>
          )*/}
        </NavLink>
        <NavLink
          to='/orders'
          className={({ isActive, isPending }) =>
            isPending ? 'pending' : isActive ? 'active' : ''
          }
          end
        >
          Orders
          {/*navigation.location?.pathname === '/orders' && <span>...</span>*/}
        </NavLink>
      </nav>

      {pendingUI}

      <Outlet />
      <NavigationDetails />
    </>
  );
};

export default PageTemplate;
