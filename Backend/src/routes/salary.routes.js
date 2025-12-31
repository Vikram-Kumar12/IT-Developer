const express = require('express');
const router = express.Router();
const {
  setSalary,
  updateSalary,
  getSalaryHistory,
  generateMonthlyRecord,
} = require('../controllers/salary.controller');
const { authenticate, authorize } = require('../middleware/auth');

// Apply authentication and admin authorization to all routes
router.use(authenticate);
router.use(authorize(['admin']));

// Set new salary record
router.post('/', setSalary);

// Update salary record
router.put('/:salaryId', updateSalary);

// Get salary history for a user
router.get('/history/:userId', getSalaryHistory);

// Generate monthly salary records for all employees
router.post('/generate/monthly', generateMonthlyRecord);

module.exports = router;
