import { useState } from 'react';
import { CircleAlert, TriangleAlert } from 'lucide-react';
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
    <form onSubmit={handleDelete} className="tc-glass rounded-[40px] p-6 sm:p-9">
      <h2 className="tc-title flex items-center gap-3 text-[1.3rem] text-[#b01037]">
        <span className="grid size-11 flex-none place-items-center rounded-full bg-[#ffe6ea]"><TriangleAlert size={21} aria-hidden="true" /></span>
        Danger zone
      </h2>
      <p className="mb-6 mt-4 max-w-[64ch] leading-relaxed text-soft">
        Deleting your account is permanent. Your profile and all your capsules are removed. Pictures and other files
        you added stay in the file storage of this site; ask its owner to remove them.
      </p>
      {user?.has_password && (
        <label className="mb-6 block max-w-sm font-semibold">
          Your password
          <input
            type="password"
            name="password"
            required
            autoComplete="current-password"
            className="tc-field mt-1.5 font-normal"
          />
        </label>
      )}
      {error && (
        <p role="alert" className="mb-6 flex items-start gap-2.5 rounded-[18px] bg-[#ffe6ea] px-4 py-3 font-semibold text-[#a30f30]">
          <CircleAlert size={20} className="mt-0.5 flex-none" aria-hidden="true" /> {error}
        </p>
      )}
      <button type="submit" className="tc-btn tc-btn-danger">Delete my account</button>
    </form>
  );
};

export default DeleteAccount;
