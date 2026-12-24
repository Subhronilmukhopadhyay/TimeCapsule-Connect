import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import api from '../../../services/api';
import { describeError } from '../../../services/errors';
import { login as authLogin } from '../../../store/slices/authSlice';

const field = 'w-full border p-2 rounded';
const button = 'bg-blue-600 text-white px-4 py-2 rounded cursor-pointer disabled:opacity-60';

/** A form that sends itself and says whether it worked. */
const SettingsForm = ({ title, submitLabel, done, onSubmit, children }) => {
  const [result, setResult] = useState(null); // { ok, text }
  const [isSending, setIsSending] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    setIsSending(true);
    setResult(null);
    try {
      await onSubmit(Object.fromEntries(new FormData(form)));
      form.querySelectorAll('[type=password]').forEach((input) => {
        input.value = '';
      });
      setResult({ ok: true, text: done });
    } catch (error) {
      setResult({ ok: false, text: error.isAxiosError ? describeError(error).message : error.message });
    }
    setIsSending(false);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 mb-10">
      <h3 className="text-lg font-semibold mb-4">{title}</h3>
      {children}
      {result && (
        <p role={result.ok ? 'status' : 'alert'} className={result.ok ? 'text-green-700' : 'text-red-600'}>
          {result.text}
        </p>
      )}
      <button type="submit" className={button} disabled={isSending}>{submitLabel}</button>
    </form>
  );
};

const ProfileSettings = () => {
  const user = useSelector((state) => state.auth.userData);
  const dispatch = useDispatch();
  const show = ({ data }) => dispatch(authLogin({ userData: data }));

  const saveName = async ({ name }) => show(await api.patch('/api/account', { name }));

  const savePassword = async ({ currentPassword, newPassword, repeated }) => {
    if (newPassword !== repeated) throw new Error('The new passwords are not the same');
    show(await api.put('/api/account/password', { currentPassword, newPassword }));
  };

  return (
    <>
      <SettingsForm title="Profile Information" submitLabel="Save" done="Your profile was saved." onSubmit={saveName}>
        <label className="block">
          Name
          <input type="text" name="name" defaultValue={user?.name ?? ''} required maxLength={100} className={field} />
        </label>
        <label className="block">
          Email
          <input type="email" value={user?.email ?? ''} disabled className={`${field} bg-gray-100 text-gray-600`} />
        </label>
      </SettingsForm>

      <SettingsForm
        title={user?.has_password ? 'Change Password' : 'Set a Password'}
        submitLabel={user?.has_password ? 'Change password' : 'Set password'}
        done="Your password was saved."
        onSubmit={savePassword}
      >
        {user?.has_password && (
          <label className="block">
            Current password
            <input type="password" name="currentPassword" required autoComplete="current-password" className={field} />
          </label>
        )}
        <label className="block">
          New password
          <input type="password" name="newPassword" required minLength={8} autoComplete="new-password" className={field} />
        </label>
        <label className="block">
          Repeat the new password
          <input type="password" name="repeated" required autoComplete="new-password" className={field} />
        </label>
      </SettingsForm>
    </>
  );
};

export default ProfileSettings;
