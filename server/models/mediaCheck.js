import { Schema, model } from 'mongoose';

/** An uploaded file that still has to be compared with the capsules. See utils/mediaCleanup.js. */
const mediaCheckSchema = new Schema({
  _id: { type: String, required: true }, // the file's Google Drive id
  dueAt: { type: Date, required: true, index: true },
});

export default model('MediaCheck', mediaCheckSchema);
