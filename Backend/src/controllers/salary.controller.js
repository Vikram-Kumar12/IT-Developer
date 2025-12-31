const Salary = require('../models/Salary');
const User = require('../models/User');

// Set Salary
exports.setSalary = async (req, res) => {
  try {
    const { userId, baseSalary, bonus, month, year } = req.body;

    if (!userId || baseSalary === undefined || month === undefined || year === undefined) {
      return res.status(400).json({
        success: false,
        message: 'userId, baseSalary, month, and year are required',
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

    // Check if salary record already exists for this month/year
    const existingSalary = await Salary.findOne({ userId, month, year });
    if (existingSalary) {
      return res.status(400).json({
        success: false,
        message: 'Salary record already exists for this month and year',
      });
    }

    const salary = await Salary.create({
      userId,
      baseSalary,
      bonus: bonus || 0,
      month,
      year,
    });

    res.status(201).json({
      success: true,
      message: 'Salary record created successfully',
      data: {
        ...salary.toObject(),
        totalSalary: salary.getTotalSalary(),
      },
    });
  } catch (error) {
    console.error('Error setting salary:', error);
    res.status(500).json({
      success: false,
      message: 'Error setting salary',
      error: error.message,
    });
  }
};

// Update Salary
exports.updateSalary = async (req, res) => {
  try {
    const { salaryId } = req.params;
    const updates = req.body;

    if (!salaryId) {
      return res.status(400).json({
        success: false,
        message: 'Salary ID is required',
      });
    }

    const salary = await Salary.findByIdAndUpdate(salaryId, updates, {
      new: true,
      runValidators: true,
    });

    if (!salary) {
      return res.status(404).json({
        success: false,
        message: 'Salary record not found',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Salary record updated successfully',
      data: {
        ...salary.toObject(),
        totalSalary: salary.getTotalSalary(),
      },
    });
  } catch (error) {
    console.error('Error updating salary:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating salary',
      error: error.message,
    });
  }
};

// Get Salary History
exports.getSalaryHistory = async (req, res) => {
  try {
    const { userId, page = 1, limit = 10 } = req.query;

    if (!userId) {
      return res.status(400).json({
        success: false,
        message: 'userId is required',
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

    const pageNum = parseInt(page, 10);
    const limitNum = parseInt(limit, 10);
    const skip = (pageNum - 1) * limitNum;

    const salaries = await Salary.find({ userId })
      .skip(skip)
      .limit(limitNum)
      .sort({ year: -1, month: -1 });

    const totalRecords = await Salary.countDocuments({ userId });

    // Add totalSalary to each record
    const salariesWithTotal = salaries.map(salary => ({
      ...salary.toObject(),
      totalSalary: salary.getTotalSalary(),
    }));

    res.status(200).json({
      success: true,
      message: 'Salary history retrieved successfully',
      data: {
        salaries: salariesWithTotal,
        pagination: {
          currentPage: pageNum,
          totalPages: Math.ceil(totalRecords / limitNum),
          totalRecords,
          recordsPerPage: limitNum,
        },
      },
    });
  } catch (error) {
    console.error('Error fetching salary history:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching salary history',
      error: error.message,
    });
  }
};

// Generate Monthly Record
exports.generateMonthlyRecord = async (req, res) => {
  try {
    const { month, year } = req.body;

    if (!month || !year) {
      return res.status(400).json({
        success: false,
        message: 'month and year are required',
      });
    }

    // Find all employees and create salary records for the month
    const users = await User.find({ isActive: true, role: 'employee' });

    const createdRecords = [];
    const failedRecords = [];

    for (const user of users) {
      try {
        const existingSalary = await Salary.findOne({
          userId: user._id,
          month,
          year,
        });

        if (!existingSalary) {
          const salary = await Salary.create({
            userId: user._id,
            baseSalary: 0,
            bonus: 0,
            month,
            year,
          });
          createdRecords.push(salary);
        }
      } catch (err) {
        failedRecords.push({
          userId: user._id,
          error: err.message,
        });
      }
    }

    res.status(201).json({
      success: true,
      message: 'Monthly salary records generated',
      data: {
        createdCount: createdRecords.length,
        failedCount: failedRecords.length,
        createdRecords,
        failedRecords,
      },
    });
  } catch (error) {
    console.error('Error generating monthly records:', error);
    res.status(500).json({
      success: false,
      message: 'Error generating monthly records',
      error: error.message,
    });
  }
};
