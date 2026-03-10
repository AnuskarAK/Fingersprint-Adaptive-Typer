import express from 'express';
import { saveSessionData, getStats } from '../controllers/analyticsController.js';

import jwt from 'jsonwebtoken';
import User from '../models/User.js';

// Optional auth middleware
const optionalAuth = async (req, res, next) => {
  let token;
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      token = req.headers.authorization.split(' ')[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      req.user = await User.findById(decoded.id).select('-password');
    } catch (error) {
      console.error('Optional auth failed:', error);
      // We don't return 401 because it's optional
    }
  }
  next();
};

const router = express.Router();

router.post('/session', optionalAuth, saveSessionData);
router.get('/stats', optionalAuth, getStats);

export default router;
