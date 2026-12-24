import express from 'express';
import { uploadChunk, completeUpload } from '../controllers/MediaController.js'
import multer from 'multer';
import authenticate from '../controllers/authController.js';

const MAX_CHUNK_BYTES = 25 * 1024 * 1024;

const router = express.Router();
router.use(authenticate);

const upload = multer({ dest: 'uploads/tmp/', limits: { fileSize: MAX_CHUNK_BYTES } });

// send media to google drive in chuck
router.post('/upload-chunk', upload.single('chunk'), uploadChunk);

// send media to google drive complete
router.post('/upload-complete', completeUpload);

export default router;
