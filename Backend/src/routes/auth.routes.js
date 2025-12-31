const express = require('express');
const router = express.Router();
const {
  adminCreateUser,
  loginUser,
  getProfile,
} = require('../controllers/auth.controller');
const { authenticate, authorize } = require('../middleware/auth');

// Public routes
router.post('/login', loginUser);

// Admin routes
router.post('/admin/create-user', authenticate, authorize(['admin']), adminCreateUser);

// Protected routes
router.get('/me', authenticate, getProfile);

module.exports = router;
