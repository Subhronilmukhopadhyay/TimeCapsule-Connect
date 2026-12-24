import crypto from 'crypto';
import Capsule from '../models/capsule.js';
import LiveDoc from '../models/liveDoc.js';
import { recordActivity } from '../utils/activityLog.js';
import { media } from '../utils/media.js';
import { createRooms } from './rooms.js';

/** Keeps live capsules in MongoDB: the readable content, and the shared document behind it. */
const store = {
  async load(id) {
    const [capsule, liveDoc] = await Promise.all([Capsule.findById(id).lean(), liveSession(id)]);
    if (!capsule) throw new Error(`Capsule ${id} does not exist`);
    return {
      session: liveDoc.session,
      state: liveDoc.state ?? null,
      title: capsule.title,
      content: capsule.content ?? [],
    };
  },

  async keepState(id, state) {
    await LiveDoc.updateOne({ _id: id }, { $set: { state } });
  },

  async save(id, { title, content, state }) {
    await LiveDoc.updateOne({ _id: id }, { $set: { state } });
    // Answers with the capsule as it was before this save.
    const before = await Capsule.findOneAndUpdate(
      { _id: id },
      {
        $set: { title: title.trim() || 'Untitled Capsule', content, lastEdited: new Date() },
        $inc: { revision: 1 },
      },
      { projection: { content: 1 } }
    ).lean();
    if (before) media.contentChanged(before.content, content);
  },
};

/** The current live session of a capsule. Starts one for capsules made live before sessions existed. */
export const liveSession = async (id) =>
  LiveDoc.findOneAndUpdate(
    { _id: id },
    { $setOnInsert: { session: crypto.randomUUID() } },
    { upsert: true, new: true }
  );

export const rooms = createRooms({
  store,
  onPresence: async (capsuleId, user, kind) => {
    await recordActivity(capsuleId, user, [{ kind, count: 1 }]);
    await rooms.announceActivity(capsuleId);
  },
});
