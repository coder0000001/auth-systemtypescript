import { useState, useEffect } from 'react';
import { trpc } from '../../utils/trpc';

export function ProfileForm() {
  const { data: user, isLoading } = trpc.user.getProfile.useQuery();
  const updateProfile = trpc.user.updateProfile.useMutation();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (user) {
      setName(user.name || '');
      setEmail(user.email || '');
    }
  }, [user]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(false);
    
    updateProfile.mutate({ name, email }, {
      onSuccess: () => {
        setSuccess(true);
      },
      onError: (err) => {
        setError(err.message);
      }
    });
  };

  if (isLoading) return <div>Loading...</div>;

  return (
    <div className="profile-container">
      <h2>Profile</h2>
      {error && <div className="error">{error}</div>}
      {success && <div className="success">Profile updated successfully!</div>}
      <form onSubmit={handleSubmit}>
        <div>
          <label>Username</label>
          <input type="text" value={user?.username} disabled />
        </div>
        <div>
          <label>Email</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>
        <div>
          <label>Name</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </div>
        <button type="submit" disabled={updateProfile.isLoading}>
          {updateProfile.isLoading ? 'Updating...' : 'Update Profile'}
        </button>
      </form>
    </div>
  );
}