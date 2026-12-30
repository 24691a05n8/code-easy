import { Router } from 'express';
import {
  getProfile,
  updateProfile,
  changePassword,
  deleteAccount,
  getHistory,
  getHistoryItem,
  deleteHistoryItem,
  clearHistory,
} from '../controllers/userController.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

router.use(requireAuth);

router.get('/profile', getProfile);
router.patch('/profile', updateProfile);
router.post('/change-password', changePassword);
router.delete('/account', deleteAccount);

router.get('/history', getHistory);
router.get('/history/:id', getHistoryItem);
router.delete('/history/:id', deleteHistoryItem);
router.delete('/history', clearHistory);

export default router;
