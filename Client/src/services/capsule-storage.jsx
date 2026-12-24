// services/capsule-storage.js
import DOMPurify from 'dompurify';
import api from './api';
import { cleanContent } from './capsule-content';
import { describeError } from './errors';

const isSafeUrl = (url) => Boolean(url) && DOMPurify.isValidAttribute('a', 'href', url);

/** Makes every request fail with a message that can be shown. */
const ask = async (request) => {
  try {
    return (await request).data;
  } catch (error) {
    const problem = describeError(error);
    throw Object.assign(new Error(problem.message, { cause: error }), problem);
  }
};

/** Cleans content before saving. See capsule-content.js for what that covers. */
const sanitizeContent = (content) => {
  // Saving nothing over a real capsule would wipe it, so refuse instead.
  if (!Array.isArray(content)) {
    throw new Error('Capsule content is missing');
  }
  return cleanContent(content, isSafeUrl);
};

/** Repairs content from capsules saved before nested blocks were handled. */
const repairLoaded = (capsule) =>
  Array.isArray(capsule?.content)
    ? { ...capsule, content: cleanContent(capsule.content, isSafeUrl) }
    : capsule;

/** @returns {Promise<{id: string, revision: number}>} */
export const createCapsule = (title, content) =>
  ask(api.post('/create/capsule', { title, content: sanitizeContent(content) }));

/**
 * Saves a new version of a capsule.
 *
 * @param {string} id
 * @param {{title: string, content: Array, revision: number}} version - `revision` is the version
 *   these changes were made to; the server refuses to overwrite a newer one
 * @returns {Promise<{revision: number}>}
 */
export const updateCapsule = (id, { title, content, revision }) =>
  ask(api.patch(`/create/capsule/${id}`, { title, content: sanitizeContent(content), revision }));

/** Loads a capsule for editing. */
export const loadCapsule = async (id) => repairLoaded(await ask(api.get(`/create/capsule/${id}`)));

/** Loads a capsule for reading. */
export const loadViewCapsule = async (id) => repairLoaded(await ask(api.get(`/view/capsule/${id}`)));

/** Opens a capsule that is tied to a place, for someone who is there. */
export const openAtPlace = async (id, { latitude, longitude }) =>
  repairLoaded(await ask(api.post(`/view/capsule/${id}/open`, { latitude, longitude })));

/** @param {'like'|'bookmark'} mark */
export const markCapsule = (id, mark, on) => ask(api.put(`/view/capsule/${id}/${mark}`, { on }));

/** Turns live editing on or off. */
export const setCapsuleLive = (id, isCollab) =>
  ask(api.post(`/create/capsule/capsules/${id}/collab`, { isCollab }));

export const lockCapsule = (id, lockSettings) =>
  ask(api.patch(`/create/capsule/${id}/lock`, { lockSettings }));

/** Deletes a draft or an unlocked capsule for good. The server refuses for a locked one. */
export const deleteCapsule = (id) => ask(api.delete(`/create/capsule/${id}`));

export const loadActivity = (id) => ask(api.get(`/create/capsule/${id}/activity`));

export const reportActivity = (id, entries) =>
  ask(api.post(`/create/capsule/${id}/activity`, { entries }));
