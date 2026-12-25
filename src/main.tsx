import { RouterProvider, createRouter } from '@tanstack/react-router';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';

// Import the generated route tree
import { Provider } from 'react-redux';
import { Toaster } from 'sonner';
import { routeTree } from './routeTree.gen';
import { useAppSelector } from './store/hooks';
import { selectIsAuthenticated } from './store/selectors';
import { store } from './store';

// Create a new router instance
const router = createRouter({
  routeTree,
  basepath: import.meta.env.BASE_URL,
  context: {
    auth: {
      isAuthenticated: false,
    },
  },
});

const AppRouterProvider = () => {
  const isAuthenticated = useAppSelector(selectIsAuthenticated);

  return (
    <RouterProvider
      router={router}
      context={{
        auth: {
          isAuthenticated,
        },
      }}
    />
  );
};

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Provider store={store}>
      <AppRouterProvider />
      <Toaster richColors />
    </Provider>
  </StrictMode>,
);
