import { Schema, model } from 'mongoose';

/** One line of "who did what" in a capsule. See utils/activityLog.js. */
const activitySchema = new Schema({
  capsule: { type: String, required: true },
  user: { type: Number, required: true },
  name: { type: String },
  kind: { type: String, required: true },
  what: { type: String },
  detail: { type: String },
  count: { type: Number, default: 1 },
  at: { type: Date, default: Date.now },
});

activitySchema.index({ capsule: 1, at: -1 });

export default model('Activity', activitySchema);
