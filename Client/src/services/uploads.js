import { useCallback, useSyncExternalStore } from 'react';
import api from './api';
import { describeError } from './errors';
import { rememberLocalCopy } from './media-url';
import { insertMedia, mediaTypeForFile } from './withMedia';

const CHUNK_BYTES = 5 * 1024 * 1024;
const MAX_BYTES = 2000 * 1024 * 1024;
const ATTEMPTS = 3;
/** Sending a part over a slow line, or storing a large file, takes a while. */
const UPLOAD_TIMEOUT_MS = 15 * 60 * 1000;

/**
 * Files being uploaded from this page, by their temporary `blob:` address.
 * Each is { file, state: 'uploading' | 'done' | 'failed', progress, error, url }.
 */
const uploads = new Map();
const listeners = new Set();

const update = (localUrl, change) => {
  uploads.set(localUrl, { ...uploads.get(localUrl), ...change });
  listeners.forEach((listener) => listener());
};

export const subscribeToUploads = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

export const isTemporaryUrl = (url) => String(url ?? '').startsWith('blob:');

export const getUpload = (localUrl) => uploads.get(localUrl);

/** The upload behind a media block, if there is one. Re-renders as it progresses. */
export const useUpload = (url) =>
  useSyncExternalStore(
    subscribeToUploads,
    useCallback(() => uploads.get(url), [url])
  );

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/** Repeats a request when the connection or the server failed, but not when it was refused. */
const withRetries = async (request) => {
  for (let attempt = 1; ; attempt += 1) {
    try {
      return await request();
    } catch (error) {
      const refused = error.response && error.response.status < 500;
      if (refused || attempt === ATTEMPTS) throw error;
      await wait(1000 * attempt);
    }
  }
};

const newId = () =>
  Array.from(crypto.getRandomValues(new Uint8Array(16)), (byte) => byte.toString(16).padStart(2, '0')).join('');

const send = async (localUrl) => {
  const { file } = uploads.get(localUrl);
  const uploadId = newId();
  const totalChunks = Math.max(1, Math.ceil(file.size / CHUNK_BYTES));
  update(localUrl, { state: 'uploading', progress: 0, error: null });

  try {
    for (let index = 0; index < totalChunks; index += 1) {
      const start = index * CHUNK_BYTES;
      const form = new FormData();
      form.append('uploadId', uploadId);
      form.append('index', index);
      form.append('chunk', file.slice(start, start + CHUNK_BYTES));
      await withRetries(() =>
        api.post('/media-handle/upload-chunk', form, {
          timeout: UPLOAD_TIMEOUT_MS,
          onUploadProgress: ({ loaded }) =>
            update(localUrl, { progress: Math.min(0.99, (start + loaded) / (file.size || 1)) }),
        })
      );
    }

    const { data } = await api.post(
      '/media-handle/upload-complete',
      { uploadId, fileName: file.name, totalChunks },
      { timeout: UPLOAD_TIMEOUT_MS }
    );
    rememberLocalCopy(data.url, localUrl);
    update(localUrl, { state: 'done', progress: 1, url: data.url });
  } catch (error) {
    console.error(`Could not upload ${file.name}:`, error);
    update(localUrl, { state: 'failed', error: describeError(error).message });
  }
};

export const retryUpload = (localUrl) => send(localUrl);

/** Adds files to the capsule and starts uploading them right away. */
export const insertFiles = (editor, files, type) => {
  Array.from(files).forEach((file) => {
    if (file.size > MAX_BYTES) {
      window.alert(`"${file.name}" is larger than the 2 GB limit.`);
      return;
    }

    const localUrl = URL.createObjectURL(file);
    uploads.set(localUrl, { file, state: 'uploading', progress: 0 });
    insertMedia(editor, {
      type: type ?? mediaTypeForFile(file),
      url: localUrl,
      name: file.name,
      mime: file.type,
      size: file.size,
    });
    send(localUrl);
  });
};
