/** Trying these again would fail the same way, so saving waits for the person to decide. */
const FINAL_CODES = ['conflict', 'live', 'locked', 'not-allowed', 'not-found', 'place'];

/**
 * Turns a failed request into something that can be shown.
 *
 * @returns {{code: string, message: string, final: boolean, details: object}}
 */
export const describeError = (error) => {
  const { status, data } = error?.response ?? {};
  const code = data?.code ?? (status === 401 ? 'signed-out' : status ? 'failed' : 'offline');
  const message =
    {
      'signed-out': 'You have been signed out.',
      offline: 'The server cannot be reached. Check your internet connection.',
    }[code] ??
    data?.error ??
    'Something went wrong. Please try again.';
  return { code, message, final: FINAL_CODES.includes(code), details: data ?? {} };
};
