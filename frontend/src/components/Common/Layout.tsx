import { Link, Outlet } from 'react-router-dom';
import { trpc } from '../../utils/trpc';
import { useAuth } from '../../hooks/useAuth';

export function Layout() {
  const { data: user } = trpc.user.getProfile.useQuery();
  const { logout } = useAuth();

  return (
    <div className="app-container">
      <nav>
        <ul>
          <li><Link to="/">Home</Link></li>
          {!user ? (
            <>
              <li><Link to="/login">Login</Link></li>
              <li><Link to="/register">Register</Link></li>
            </>
          ) : (
            <>
              <li><Link to="/profile">Profile</Link></li>
              <li><button onClick={() => logout.mutate()}>Logout</button></li>
            </>
          )}
        </ul>
      </nav>
      <main>
        <Outlet />
      </main>
    </div>
  );
}