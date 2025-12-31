const Employee = require('../models/Employee');
const User = require('../models/User');

// Add Employee
exports.addEmployee = async (req, res) => {
  try {
    const { userId, name, contact, department, role, salary, joinDate, profileImage } = req.body;

    if (!userId || !name) {
      return res.status(400).json({
        success: false,
        message: 'userId and name are required',
      });
    }

    // Check if user exists
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    // Check if employee already exists
    const existingEmployee = await Employee.findOne({ userId });
    if (existingEmployee) {
      return res.status(400).json({
        success: false,
        message: 'Employee profile already exists for this user',
      });
    }

    const employee = await Employee.create({
      userId,
      name,
      contact,
      department,
      role,
      salary,
      joinDate,
      profileImage,
    });

    res.status(201).json({
      success: true,
      message: 'Employee added successfully',
      data: employee,
    });
  } catch (error) {
    console.error('Error adding employee:', error);
    res.status(500).json({
      success: false,
      message: 'Error adding employee',
      error: error.message,
    });
  }
};

// Update Employee
exports.updateEmployee = async (req, res) => {
  try {
    const { employeeId } = req.params;
    const updates = req.body;

    if (!employeeId) {
      return res.status(400).json({
        success: false,
        message: 'Employee ID is required',
      });
    }

    const employee = await Employee.findByIdAndUpdate(employeeId, updates, {
      new: true,
      runValidators: true,
    });

    if (!employee) {
      return res.status(404).json({
        success: false,
        message: 'Employee not found',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Employee updated successfully',
      data: employee,
    });
  } catch (error) {
    console.error('Error updating employee:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating employee',
      error: error.message,
    });
  }
};

// Delete Employee
exports.deleteEmployee = async (req, res) => {
  try {
    const { employeeId } = req.params;

    if (!employeeId) {
      return res.status(400).json({
        success: false,
        message: 'Employee ID is required',
      });
    }

    const employee = await Employee.findByIdAndDelete(employeeId);

    if (!employee) {
      return res.status(404).json({
        success: false,
        message: 'Employee not found',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Employee deleted successfully',
      data: employee,
    });
  } catch (error) {
    console.error('Error deleting employee:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting employee',
      error: error.message,
    });
  }
};

// Get Employees with pagination and filters
exports.getEmployees = async (req, res) => {
  try {
    const { page = 1, limit = 10, department, role, search } = req.query;

    const filters = {};

    if (department) {
      filters.department = department;
    }

    if (role) {
      filters.role = role;
    }

    if (search) {
      filters.$or = [
        { name: { $regex: search, $options: 'i' } },
        { contact: { $regex: search, $options: 'i' } },
        { department: { $regex: search, $options: 'i' } },
      ];
    }

    const pageNum = parseInt(page, 10);
    const limitNum = parseInt(limit, 10);
    const skip = (pageNum - 1) * limitNum;

    const employees = await Employee.find(filters)
      .skip(skip)
      .limit(limitNum)
      .populate('userId', 'name email role department')
      .sort({ createdAt: -1 });

    const totalEmployees = await Employee.countDocuments(filters);

    res.status(200).json({
      success: true,
      message: 'Employees retrieved successfully',
      data: {
        employees,
        pagination: {
          currentPage: pageNum,
          totalPages: Math.ceil(totalEmployees / limitNum),
          totalEmployees,
          employeesPerPage: limitNum,
        },
      },
    });
  } catch (error) {
    console.error('Error fetching employees:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching employees',
      error: error.message,
    });
  }
};
