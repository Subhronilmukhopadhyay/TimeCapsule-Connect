import 'dotenv/config';
import http from 'http';
import express from 'express';
import { connectDB } from './config/db.js';
import { startLiveServer } from './live/liveServer.js';
import { updateOldCapsules } from './utils/capsuleUpdate.js';
import { media } from './utils/media.js';
import unlockScheduler from './utils/unlockScheduler.js';
import errorHandler from './middleware/errorHandler.js';
import securityMiddleware from './middleware/security.js';
import accountRoutes from './routes/accountRoutes.js';
import authRoutes from './routes/authRoutes.js';
import CreateCapsuleRoutes from './routes/createCapsuleRoutes.js';
import ViewCapsuleRoutes from './routes/ViewCapsuleRoutes.js';
import mediaHandle from './routes/mediaHandle.js';

const app = express();
const server = http.createServer(app);

// Database Connection
connectDB();

//cron-job for every 30 mins to see if locked capsule can be now unlocked
unlockScheduler();

// Retries moving removed pictures to the trash, and finds uploads that were never saved
media.start();

// Capsules from before lists and search were made for millions of them
updateOldCapsules().catch((error) => console.error('Could not update older capsules, will try at the next start:', error));

// Middleware
securityMiddleware(app);

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/account', accountRoutes);
app.use('/media-handle',mediaHandle);
app.use('/create/capsule', CreateCapsuleRoutes);
app.use('/view/capsule', ViewCapsuleRoutes);

app.use(errorHandler);

// Live editing, on the same port
const live = startLiveServer(server);

const PORT = process.env.PORT || 5000;
server.on('error', (error) => {
  console.error(
    error.code === 'EADDRINUSE'
      ? `Port ${PORT} is already used by another program. Stop it, or choose another PORT.`
      : error
  );
  process.exit(1);
});
server.listen(PORT, () => console.log(`Server running on port ${PORT}`));

// Save what people are writing together before the server goes away.
let stopping = false;
const stop = async () => {
  if (stopping) return;
  stopping = true;
  setTimeout(() => process.exit(1), 8000).unref();
  await live.stop();
  process.exit(0);
};
process.on('SIGTERM', stop);
process.on('SIGINT', stop);
