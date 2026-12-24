import express from 'express';
import { changePassword, deleteAccount, getNews, updateProfile } from '../controllers/accountController.js';
import authenticate from '../controllers/authController.js';
import { validateNewPassword, validateProfile } from '../middleware/validation.js';

const router = express.Router();
router.use(authenticate);

router.patch('/', validateProfile, updateProfile);
router.put('/password', validateNewPassword, changePassword);
router.delete('/', deleteAccount);
router.get('/news', getNews);

export default router;
