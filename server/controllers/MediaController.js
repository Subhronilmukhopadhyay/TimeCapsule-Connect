import fs from 'fs';
import path from 'path';
import { Readable } from 'stream';
import { uploadStreamToDrive } from '../config/googleDrive.js';
import { media } from '../utils/media.js';
import { refuse } from '../utils/responses.js';

const TMP = path.join('uploads', 'tmp');
const UPLOAD_ID = /^[A-Za-z0-9-]{8,64}$/;
const MAX_CHUNKS = 2000;
const ABANDONED_MS = 24 * 60 * 60 * 1000;
const SWEEP_MS = 60 * 60 * 1000;

fs.mkdirSync(TMP, { recursive: true });

/** The person's id is part of the name, so nobody can touch someone else's upload. */
const chunkPath = (userId, uploadId, index) => path.join(TMP, `${userId}-${uploadId}-${index}`);

const wholeNumber = (value, max) => {
  const number = Number(value);
  return Number.isInteger(number) && number >= 0 && number <= max ? number : null;
};

const removeFiles = (paths) =>
  Promise.all(paths.map((file) => fs.promises.rm(file, { force: true }).catch(() => {})));

async function* readInOrder(paths) {
  for (const file of paths) yield* fs.createReadStream(file);
}

/**
 * Saves a single uploaded chunk to the temporary storage.
 * POST /media-handle/upload-chunk, with `chunk`, `uploadId` and `index`
 */
export const uploadChunk = async (req, res) => {
  const { uploadId } = req.body ?? {};
  const index = wholeNumber(req.body?.index, MAX_CHUNKS - 1);

  try {
    if (!req.file || !UPLOAD_ID.test(uploadId) || req.body.index === '' || index === null) {
      if (req.file) await removeFiles([req.file.path]);
      return refuse(res, 400, 'invalid', 'The file could not be read');
    }
    await fs.promises.rename(req.file.path, chunkPath(req.user.id, uploadId, index));
    res.status(200).json({ success: true });
  } catch (err) {
    console.error('Error saving chunk:', err);
    if (req.file) await removeFiles([req.file.path]);
    res.status(500).json({ error: 'The file could not be saved. Please try again.' });
  }
};

/**
 * Finalizes a chunked upload: sends the chunks to Google Drive as one file.
 * POST /media-handle/upload-complete, with `uploadId`, `fileName` and `totalChunks`
 */
export const completeUpload = async (req, res) => {
  const { uploadId, fileName } = req.body ?? {};
  const total = wholeNumber(req.body?.totalChunks, MAX_CHUNKS);
  if (!UPLOAD_ID.test(uploadId) || !total || typeof fileName !== 'string') {
    return refuse(res, 400, 'invalid', 'The file could not be read');
  }

  const name = path.basename(fileName).slice(0, 200) || 'file';
  const chunks = Array.from({ length: total }, (_, index) => chunkPath(req.user.id, uploadId, index));

  try {
    const missing = chunks.findIndex((file) => !fs.existsSync(file));
    if (missing !== -1) return refuse(res, 400, 'invalid', 'Part of the file is missing. Please try again.');

    const url = await uploadStreamToDrive(Readable.from(readInOrder(chunks), { objectMode: false }), name);
    await media.uploaded(url);
    res.status(200).json({ url, name });
  } catch (err) {
    console.error('Error storing file:', err);
    res.status(502).json({ error: 'The file could not be stored. Please try again.' });
  } finally {
    await removeFiles(chunks);
  }
};

/** Removes pieces of uploads that were never finished. */
const sweep = async () => {
  try {
    for (const name of await fs.promises.readdir(TMP)) {
      const file = path.join(TMP, name);
      const { mtimeMs } = await fs.promises.stat(file);
      if (Date.now() - mtimeMs > ABANDONED_MS) await removeFiles([file]);
    }
  } catch (err) {
    console.error('Error cleaning up uploads:', err);
  }
};
sweep();
setInterval(sweep, SWEEP_MS).unref();
