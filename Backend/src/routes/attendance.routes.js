const express = require('express');
const router = express.Router();
const {
  markCheckIn,
  markCheckOut,
  editAttendance,
  getMonthlyAttendance,
} = require('../controllers/attendance.controller');
const { authenticate, authorize } = require('../middleware/auth');

// Apply authentication to all routes
router.use(authenticate);

// Employees can mark their own check-in/check-out
router.post('/check-in', markCheckIn);
router.post('/check-out', markCheckOut);

// View monthly attendance (employees can view their own, admin/manager can view team)
router.get('/monthly', getMonthlyAttendance);

// Edit attendance (admin and manager only)
router.put('/:attendanceId', authorize(['admin', 'manager']), editAttendance);

module.exports = router;
