import { useState } from 'react';
import { useSelector } from 'react-redux';
import api from '../../../services/api';
import { describeError } from '../../../services/errors';

const DeleteAccount = () => {
  const user = useSelector((state) => state.auth.userData);
  const [error, setError] = useState('');

  const handleDelete = async (event) => {
    event.preventDefault();
    const password = new FormData(event.currentTarget).get('password') ?? undefined;
    if (!window.confirm('Delete your account and all your capsules? This cannot be undone.')) return;
    setError('');
    try {
      await api.delete('/api/account', { data: { password } });
      localStorage.clear();
      window.location.href = '/';
    } catch (problem) {
      setError(describeError(problem).message);
    }
  };

  return (
    <form onSubmit={handleDelete} className="bg-red-50 p-4 rounded">
      <h3 className="text-lg font-semibold text-red-600 mb-2">Danger Zone</h3>
      <p className="text-sm text-red-700 mb-4">
        Deleting your account is permanent. Your profile and all your capsules are removed. Pictures and other files
        you added stay in the file storage of this site; ask its owner to remove them.
      </p>
      {user?.has_password && (
        <label className="block mb-4 text-sm">
          Your password
          <input
            type="password"
            name="password"
            required
            autoComplete="current-password"
            className="block w-full max-w-xs border p-2 rounded bg-white"
          />
        </label>
      )}
      {error && <p role="alert" className="text-red-700 mb-4">{error}</p>}
      <button type="submit" className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700 cursor-pointer">
        Delete My Account
      </button>
    </form>
  );
};

export default DeleteAccount;
