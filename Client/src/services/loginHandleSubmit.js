// loginHandleSubmit.js
import api from './api';
import { describeError } from './errors';

/** @returns {Promise<{success: boolean, user?: object, message?: string}>} */
export const loginHandleSubmit = async (email, password) => {
  try {
    const { data } = await api.post('/api/auth/login', { email, password });
    return { success: true, user: data.user };
  } catch (error) {
    // The server says what is wrong, for example that this account signs in with Google.
    return { success: false, message: error.response?.data?.error ?? describeError(error).message };
  }
};
