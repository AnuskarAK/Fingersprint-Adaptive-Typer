import express from 'express';
import { getDeveloperText, getAdaptiveText, getAIText } from '../controllers/practiceController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/code', getDeveloperText);
router.get('/adaptive', protect, getAdaptiveText);
router.post('/ai', getAIText);

export default router;
