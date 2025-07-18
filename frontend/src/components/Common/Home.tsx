import { trpc } from '../../utils/trpc';

export function Home() {
  const { data: user } = trpc.user.getProfile.useQuery();

  return (
    <div>
      <h1>Welcome {user ? user.name || user.username : 'Guest'}</h1>
      <p>
        {user 
          ? 'You are logged in and can access your profile.'
          : 'Please login or register to access your profile.'}
      </p>
    </div>
  );
}