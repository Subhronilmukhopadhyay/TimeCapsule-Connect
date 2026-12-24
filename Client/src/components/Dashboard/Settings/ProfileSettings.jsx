import { useState } from 'react';
import { CircleAlert, CircleCheck } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import api from '../../../services/api';
import { describeError } from '../../../services/errors';
import { login as authLogin } from '../../../store/slices/authSlice';
import Avatar from '../../Shared/Avatar';

const label = 'block font-semibold';
const field = 'tc-field mt-1.5 font-normal';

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
    <form onSubmit={handleSubmit} className="tc-glass mb-6 space-y-5 rounded-[40px] p-6 sm:p-9">
      <h2 className="tc-title text-[1.3rem]">{title}</h2>
      {children}
      {result && (
        <p
          role={result.ok ? 'status' : 'alert'}
          className={`flex items-start gap-2.5 rounded-[18px] px-4 py-3 font-semibold ${
            result.ok ? 'bg-peacock-tint text-peacock-deep' : 'bg-[#ffe6ea] text-[#a30f30]'
          }`}
        >
          {result.ok ? <CircleCheck size={20} className="mt-0.5 flex-none" aria-hidden="true" /> : <CircleAlert size={20} className="mt-0.5 flex-none" aria-hidden="true" />}
          {result.text}
        </p>
      )}
      <button type="submit" className="tc-btn tc-btn-primary" disabled={isSending}>{submitLabel}</button>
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
      <SettingsForm title="Profile information" submitLabel="Save" done="Your profile was saved." onSubmit={saveName}>
        <div className="flex items-center gap-4 rounded-full bg-mist p-3 pr-6">
          <Avatar id={user?.id} name={user?.name || user?.username} size={64} />
          <div className="min-w-0">
            <p className="truncate text-[1.15rem] font-bold">{user?.name || user?.username}</p>
            {user?.username && <p className="truncate text-muted">@{user.username}</p>}
          </div>
        </div>
        <label className={label}>
          Name
          <input type="text" name="name" defaultValue={user?.name ?? ''} required maxLength={100} className={field} />
        </label>
        <label className={label}>
          Email
          <input type="email" value={user?.email ?? ''} disabled className={field} />
        </label>
      </SettingsForm>

      <SettingsForm
        title={user?.has_password ? 'Change password' : 'Set a password'}
        submitLabel={user?.has_password ? 'Change password' : 'Set password'}
        done="Your password was saved."
        onSubmit={savePassword}
      >
        {user?.has_password && (
          <label className={label}>
            Current password
            <input type="password" name="currentPassword" required autoComplete="current-password" className={field} />
          </label>
        )}
        <label className={label}>
          New password
          <input type="password" name="newPassword" required minLength={8} autoComplete="new-password" className={field} />
        </label>
        <label className={label}>
          Repeat the new password
          <input type="password" name="repeated" required autoComplete="new-password" className={field} />
        </label>
      </SettingsForm>
    </>
  );
};

export default ProfileSettings;
