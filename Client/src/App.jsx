import { createBrowserRouter, Navigate, RouterProvider } from 'react-router-dom';
import { authenticatedLoader, redirectIfAuthenticatedLoader } from './services/authenticatedLoader';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import ViewCapsule from './pages/viewCapsule';
import TimeCapsulePage from './pages/TimeCapsulePage';
import ErrorPage from './pages/ErrorPage';
import NotFoundPage from './pages/NotFoundPage';
import './App.css'
import Dashboard from './pages/Dashboard.jsx';
import {Provider} from 'react-redux';
import store from '../src/store/store.js'
import Settings from '../src/components/Dashboard/Settings.jsx'
import ContentArea from '../src/components/Dashboard/ContentArea.jsx'
import Explore from '../src/components/Dashboard/Explore.jsx'
import MyCapsules from './components/Dashboard/MyCapsules.jsx';
import SharedWithMe from './components/Dashboard/SharedWithMe.jsx'
import Bookmarks from './components/Dashboard/Bookmarks.jsx'
import Search from './components/Dashboard/Search.jsx'
import PrivacyPolicy from './pages/PrivacyPolicy'
import SecurityPolicy from './pages/SecurityPolicy'
import TermsOfService from './pages/TermsOfService';

const router = createBrowserRouter([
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
].map((route) => ({ errorElement: <ErrorPage />, ...route })));

export default function App() {
  return (
    <>
      <Provider store={store}>
        <RouterProvider router={router} />
      </Provider>
    </>
  )
}
