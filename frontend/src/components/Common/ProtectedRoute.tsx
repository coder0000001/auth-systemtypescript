import { useEffect } from 'react';
import { useNavigate, Outlet } from 'react-router-dom';
import { trpc } from '../../utils/trpc';

export function ProtectedRoute() {
  const navigate = useNavigate();
  const { data: user, isLoading, error } = trpc.user.getProfile.useQuery();

  useEffect(() => {
    if (!isLoading && !user) {
      navigate('/login');
    }
  }, [user, isLoading, navigate]);

  if (isLoading) return <div>Loading...</div>;
  if (error) return <div>Error: {error.message}</div>;
  if (!user) return null;

  return <Outlet />;
}