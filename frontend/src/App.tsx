import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { httpBatchLink } from '@trpc/client';
import { useState } from 'react';
import { RouterProvider, createBrowserRouter } from 'react-router-dom';
import { trpc } from './utils/trpc';
import { Login } from './components/Auth/Login';
import { Register } from './components/Auth/Register';
import { ProfileForm } from './components/Profile/ProfileForm';
import { PasswordForm } from './components/Profile/PasswordForm';
import { ProtectedRoute } from './components/Common/ProtectedRoute';
import { Home } from './components/Common/Home';
import { Layout } from './components/Common/Layout';
import Dashboard from './pages/Dashboard'; // Import the Dashboard component

const router = createBrowserRouter([
  {
    path: '/',
    element: <Layout />,
    children: [
      { index: true, element: <Home /> },
      { path: 'login', element: <Login /> },
      { path: 'register', element: <Register /> },
      { 
        path: 'profile',
        element: <ProtectedRoute />,
        children: [
          { index: true, element: <ProfileForm /> },
          { path: 'password', element: <PasswordForm /> }
        ]
      },
      {
        path: 'dashboard',
        element: <ProtectedRoute />,
        children: [
          { 
            index: true, 
            element: <Dashboard />,
            // Optional: Add loader for pre-loading data
            async loader() {
              // You can add pre-loading logic here if needed
              return null;
            }
          }
        ]
      }
    ]
  }
]);

function App() {
  const [queryClient] = useState(() => new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 5 * 60 * 1000, // 5 minutes
        retry: 1,
      },
    },
  }));
  
  const [trpcClient] = useState(() =>
    trpc.createClient({
      links: [
        httpBatchLink({
          url: 'http://localhost:3001/trpc',
          headers() {
            const token = localStorage.getItem('token');
            return {
              Authorization: token ? `Bearer ${token}` : '',
            };
          },
        }),
      ],
    })
  );

  return (
    <trpc.Provider client={trpcClient} queryClient={queryClient}>
      <QueryClientProvider client={queryClient}>
        <RouterProvider router={router} />
      </QueryClientProvider>
    </trpc.Provider>
  );
}

export default App;