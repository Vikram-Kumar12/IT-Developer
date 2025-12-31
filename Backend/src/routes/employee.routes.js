const express = require('express');
const router = express.Router();
const {
  addEmployee,
  updateEmployee,
  deleteEmployee,
  getEmployees,
} = require('../controllers/employee.controller');
const { authenticate, authorize } = require('../middleware/auth');

// Apply authentication to all routes
router.use(authenticate);
router.use(authorize(['admin', 'manager']));

// Get all employees (admin and manager)
router.get('/', getEmployees);

// Add employee (admin only)
router.post('/', authorize(['admin']), addEmployee);

// Update employee (admin only)
router.put('/:employeeId', authorize(['admin']), updateEmployee);

// Delete employee (admin only)
router.delete('/:employeeId', authorize(['admin']), deleteEmployee);

module.exports = router;
