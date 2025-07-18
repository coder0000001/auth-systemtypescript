import { useState } from 'react';
import { trpc } from '../utils/trpc';
import { useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';

export const useAuth = () => {
  const [error, setError] = useState<string | null>(null);
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const login = trpc.auth.login.useMutation({
    onSuccess: (data) => {
      localStorage.setItem('token', data.token);
      queryClient.invalidateQueries();
      navigate('/profile');
    },
    onError: (err) => {
      setError(err.message);
    }
  });

  const register = trpc.auth.register.useMutation({
    onSuccess: (data) => {
      localStorage.setItem('token', data.token);
      queryClient.invalidateQueries();
      navigate('/profile');
    },
    onError: (err) => {
      setError(err.message);
    }
  });

  const logout = trpc.auth.logout.useMutation({
    onSuccess: () => {
      localStorage.removeItem('token');
      queryClient.invalidateQueries();
      navigate('/login');
    }
  });

  return { login, register, logout, error, setError };
};