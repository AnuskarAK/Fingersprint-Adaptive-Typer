import express from 'express';
import { registerUser, loginUser, updateTheme } from '../controllers/authController.js';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';

// Auth middleware protecting the route
const protect = async (req, res, next) => {
  let token;
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      token = req.headers.authorization.split(' ')[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      req.user = await User.findById(decoded.id).select('-password');
      return next();
    } catch (error) {
      console.error(error);
      return res.status(401).json({ message: 'Not authorized, token failed' });
    }
  }
  if (!token) {
    return res.status(401).json({ message: 'Not authorized, no token' });
  }
};

const router = express.Router();

router.post('/register', registerUser);
router.post('/login', loginUser);
router.put('/theme', protect, updateTheme);

export default router;
