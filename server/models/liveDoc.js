import { Schema, model } from 'mongoose';

/**
 * The shared document behind a capsule that is being edited live.
 *
 * `session` is new each time live editing is turned on. A browser that still
 * holds the document of an earlier session is turned away, because merging two
 * separately started documents would write every paragraph twice.
 */
const liveDocSchema = new Schema({
  _id: { type: String, required: true }, // the capsule's id
  session: { type: String, required: true },
  state: { type: Buffer },
});

export default model('LiveDoc', liveDocSchema);
