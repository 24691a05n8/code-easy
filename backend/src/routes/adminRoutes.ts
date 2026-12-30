import { Router } from 'express';
import {
  getAdminStats,
  listUsers,
  getUserDetails,
  updateUserStatus,
  deleteUserByAdmin,
} from '../controllers/adminController.js';
import { requireAuth, requireAdmin } from '../middleware/auth.js';

const router = Router();

router.use(requireAuth, requireAdmin);

router.get('/stats', getAdminStats);
router.get('/users', listUsers);
router.get('/users/:id', getUserDetails);
router.patch('/users/:id/status', updateUserStatus);
router.delete('/users/:id', deleteUserByAdmin);

export default router;
