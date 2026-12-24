import validator from 'validator';

export const cleanEmail = (email) => String(email ?? '').trim().toLowerCase();

/**
 * How addresses used to be stored: Gmail dots and "+tags" were removed and some
 * characters were replaced by codes. Accounts from that time are still stored
 * this way, so they are looked up by this form when the typed one is not found.
 */
export const legacyEmail = (email) => {
  const cleaned = cleanEmail(email);
  return validator.escape(validator.normalizeEmail(cleaned) || cleaned);
};
