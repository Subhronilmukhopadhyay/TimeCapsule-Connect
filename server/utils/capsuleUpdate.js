import Capsule from '../models/capsule.js';
import { FACT_FIELDS, factsOf } from './capsuleFacts.js';

const BATCH = 200;

/**
 * Adds what lists and search need to capsules saved by an older version. Runs
 * when the server starts, and costs next to nothing once all are done. Only adds
 * fields, and skips a capsule that is saved by somebody in the meantime.
 *
 * @returns {Promise<number>} how many were updated
 */
export const updateOldCapsules = async () => {
  await Capsule.init(); // the indexes, which also make the search for old capsules quick
  let count = 0;
  let work = [];
  const write = async () => {
    if (work.length > 0) count += (await Capsule.bulkWrite(work, { ordered: false })).modifiedCount;
    work = [];
  };

  const old = Capsule.find({ files: { $exists: false } }).select(`title content ${FACT_FIELDS}`).lean();
  for await (const capsule of old.cursor({ batchSize: BATCH })) {
    work.push({
      updateOne: { filter: { _id: capsule._id, files: { $exists: false } }, update: { $set: factsOf(capsule) } },
    });
    if (work.length === BATCH) await write();
  }
  await write();
  if (count > 0) console.log(`Updated ${count} capsules for lists and search`);
  return count;
};
