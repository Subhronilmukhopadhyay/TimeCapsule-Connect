import { setTrashedInDrive } from '../config/googleDrive.js';
import Capsule from '../models/capsule.js';
import MediaCheck from '../models/mediaCheck.js';
import { createMediaCleanup } from './mediaCleanup.js';

/**
 * Whether any saved capsule shows this file. Capsules that have not been updated
 * yet do not have a list of their files, so those are searched. Without that, a
 * file that is still used would go to the trash.
 */
const isUsed = async (id) => {
  // Matched by id, because the same file can be written as different addresses.
  // Old capsules can have media inside other blocks.
  const address = new RegExp(`[/=]${id}(?![\\w-])`);
  const places = ['content.url', 'content.children.url', 'content.children.children.url'];
  return Boolean(
    (await Capsule.exists({ files: id })) ||
      (await Capsule.exists({ files: { $exists: false }, $or: places.map((place) => ({ [place]: address })) }))
  );
};

export const media = createMediaCleanup({
  isUsed,
  setTrashed: setTrashedInDrive,
  queue: {
    put: (id, dueAt) => MediaCheck.updateOne({ _id: id }, { $set: { dueAt } }, { upsert: true }),
    remove: (id) => MediaCheck.deleteOne({ _id: id }),
    due: async (now) => (await MediaCheck.find({ dueAt: { $lte: now } }).lean()).map(({ _id }) => _id),
  },
});
