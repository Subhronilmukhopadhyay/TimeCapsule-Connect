// src/services/registerHandleSubmit.js
import api from './api';
import { describeError } from './errors';

/** @returns {Promise<{success: boolean, user?: object, message?: string}>} */
export const registerHandleSubmit = async (details) => {
  try {
    const { data } = await api.post('/api/auth/register', details);
    return { success: true, user: data.user };
  } catch (error) {
    return { success: false, message: describeError(error).message };
  }
};
