import { Router } from 'express';
import { generateCode, getMeta } from '../controllers/generateController.js';
import { optionalAuth } from '../middleware/auth.js';
import { generateLimiter } from '../middleware/rateLimiters.js';

const router = Router();

router.get('/meta', getMeta);
router.post('/', generateLimiter, optionalAuth, generateCode);

export default router;
