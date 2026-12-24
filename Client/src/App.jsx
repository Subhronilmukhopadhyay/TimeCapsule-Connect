import { useEffect, useLayoutEffect } from 'react';
import {
  createBrowserRouter,
  Navigate,
  Outlet,
  RouterProvider,
  useLocation,
  useNavigationType,
} from 'react-router-dom';
import { authenticatedLoader, redirectIfAuthenticatedLoader } from './services/authenticatedLoader';
import { showPageMeta } from './services/page-meta';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import ViewCapsule from './pages/viewCapsule';
import TimeCapsulePage from './pages/TimeCapsulePage';
import ErrorPage from './pages/ErrorPage';
import NotFoundPage from './pages/NotFoundPage';
import Dashboard from './pages/Dashboard.jsx';
import { MotionConfig } from 'framer-motion';
import {Provider} from 'react-redux';
import store from '../src/store/store.js'
import Settings from '../src/components/Dashboard/Settings.jsx'
import ContentArea from '../src/components/Dashboard/ContentArea.jsx'
import Explore from '../src/components/Dashboard/Explore.jsx'
import MyCapsules from './components/Dashboard/MyCapsules.jsx';
import SharedWithMe from './components/Dashboard/SharedWithMe.jsx'
import Bookmarks from './components/Dashboard/Bookmarks.jsx'
import Search from './components/Dashboard/Search.jsx'
import Here from './components/Dashboard/Here.jsx'
import Person from './components/Dashboard/Person.jsx'
import PrivacyPolicy from './pages/PrivacyPolicy'
import SecurityPolicy from './pages/SecurityPolicy'
import TermsOfService from './pages/TermsOfService';

/** A new page starts at its top. Going back is left to the browser, which knows the place. */
const Pages = () => {
  const { pathname } = useLocation();
  const type = useNavigationType();

  useLayoutEffect(() => {
    if (type === 'PUSH') window.scrollTo({ top: 0, behavior: 'instant' });
    // Only another page counts, not a search or a filter on the same one.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  useEffect(() => showPageMeta(pathname), [pathname]);

  return <Outlet />;
};

const pages = [
  { 
    path: '/', 
    loader: redirectIfAuthenticatedLoader(),
    element: <Home />,
  },
  { 
    path: '/login', 
    element: <Login />,
    loader: redirectIfAuthenticatedLoader(),
  },
  { 
    path: '/register', 
    element: <Register />,
    loader: redirectIfAuthenticatedLoader(),
  },
  { 
    path: '/dashboard', 
    element: <Dashboard /> ,
    loader: authenticatedLoader(),
    children:[
      {
        index:true,
        element:<ContentArea/>
      },
      {
        path:'settings',
        element:<Settings/>
      },
      {
        path:'explore',
        element:<Explore/>
      },
      {
        path:'here',
        element:<Here/>
      },
      {
        path:'people/:id',
        element:<Person/>
      },
      {
        path:'my-capsules',
        element:<MyCapsules/>
      },
      {
        path:'shared-with-me',
        element:<SharedWithMe/>
      },
      {
        path:'bookmarks',
        element:<Bookmarks/>
      },
      {
        path:'search',
        element:<Search/>
      }
    ],
  },
  {
    path: '/profile',
    element: <Navigate to="/dashboard/settings" replace />,
  },
  {
    path: '/view-capsule/:id',
    element: <ViewCapsule />,
    loader: authenticatedLoader(),
  },
  {
    // One route for new and existing capsules, so a new one is not reloaded
    // when it gets its id.
    path: '/create-capsule/:id?',
    element: <TimeCapsulePage />,
    loader: authenticatedLoader(),
  },
  {
    path: '/privacy-policy',
    element: <PrivacyPolicy />,
  },
  {
    path: '/security-policy',
    element: <SecurityPolicy />,
  },
  {
  path: '/terms-of-service',
    element: <TermsOfService />,
  },
  {
    path: '*',
    element: <NotFoundPage />,
  }
].map((route) => ({ errorElement: <ErrorPage />, ...route }));

const router = createBrowserRouter([{ element: <Pages />, children: pages }]);

export default function App() {
  return (
    <>
      <Provider store={store}>
        {/* Nothing slides or grows for people who asked their system for less motion. */}
        <MotionConfig reducedMotion="user">
          <RouterProvider router={router} />
        </MotionConfig>
      </Provider>
    </>
  )
}
