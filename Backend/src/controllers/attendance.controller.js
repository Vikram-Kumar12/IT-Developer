const Attendance = require('../models/Attendance');
const User = require('../models/User');

// Mark Check-In
exports.markCheckIn = async (req, res) => {
  try {
    const { userId } = req.body;
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (!userId) {
      return res.status(400).json({
        success: false,
        message: 'User ID is required',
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

    // Check if attendance record exists for today
    let attendance = await Attendance.findOne({
      userId,
      date: {
        $gte: today,
        $lt: new Date(today.getTime() + 24 * 60 * 60 * 1000),
      },
    });

    if (!attendance) {
      // Create new attendance record
      attendance = await Attendance.create({
        userId,
        date: new Date(),
        checkIn: new Date(),
        status: 'present',
      });
    } else if (attendance.checkIn) {
      return res.status(400).json({
        success: false,
        message: 'Check-in already marked for today',
      });
    } else {
      // Update existing record with check-in time
      attendance.checkIn = new Date();
      attendance.status = 'present';
      await attendance.save();
    }

    res.status(200).json({
      success: true,
      message: 'Check-in marked successfully',
      data: attendance,
    });
  } catch (error) {
    console.error('Error marking check-in:', error);
    res.status(500).json({
      success: false,
      message: 'Error marking check-in',
      error: error.message,
    });
  }
};

// Mark Check-Out
exports.markCheckOut = async (req, res) => {
  try {
    const { userId } = req.body;
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (!userId) {
      return res.status(400).json({
        success: false,
        message: 'User ID is required',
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

    // Find today's attendance record
    const attendance = await Attendance.findOne({
      userId,
      date: {
        $gte: today,
        $lt: new Date(today.getTime() + 24 * 60 * 60 * 1000),
      },
    });

    if (!attendance) {
      return res.status(404).json({
        success: false,
        message: 'No check-in found for today',
      });
    }

    if (!attendance.checkIn) {
      return res.status(400).json({
        success: false,
        message: 'You must check-in first before check-out',
      });
    }

    if (attendance.checkOut) {
      return res.status(400).json({
        success: false,
        message: 'Check-out already marked for today',
      });
    }

    // Update checkout time
    attendance.checkOut = new Date();
    await attendance.save();

    res.status(200).json({
      success: true,
      message: 'Check-out marked successfully',
      data: attendance,
    });
  } catch (error) {
    console.error('Error marking check-out:', error);
    res.status(500).json({
      success: false,
      message: 'Error marking check-out',
      error: error.message,
    });
  }
};

// Edit Attendance (admin/manager only)
exports.editAttendance = async (req, res) => {
  try {
    const { attendanceId } = req.params;
    const updates = req.body;

    if (!attendanceId) {
      return res.status(400).json({
        success: false,
        message: 'Attendance ID is required',
      });
    }

    const attendance = await Attendance.findByIdAndUpdate(attendanceId, updates, {
      new: true,
      runValidators: true,
    });

    if (!attendance) {
      return res.status(404).json({
        success: false,
        message: 'Attendance record not found',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Attendance record updated successfully',
      data: attendance,
    });
  } catch (error) {
    console.error('Error editing attendance:', error);
    res.status(500).json({
      success: false,
      message: 'Error editing attendance',
      error: error.message,
    });
  }
};

// Get Monthly Attendance
exports.getMonthlyAttendance = async (req, res) => {
  try {
    const { userId, month, year } = req.query;

    if (!userId || !month || !year) {
      return res.status(400).json({
        success: false,
        message: 'userId, month, and year are required',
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

    const monthNum = parseInt(month, 10);
    const yearNum = parseInt(year, 10);

    const startDate = new Date(yearNum, monthNum - 1, 1);
    const endDate = new Date(yearNum, monthNum, 0);

    const attendance = await Attendance.find({
      userId,
      date: {
        $gte: startDate,
        $lte: endDate,
      },
    }).sort({ date: 1 });

    const stats = {
      present: attendance.filter(a => a.status === 'present').length,
      absent: attendance.filter(a => a.status === 'absent').length,
      late: attendance.filter(a => a.status === 'late').length,
      halfDay: attendance.filter(a => a.status === 'half-day').length,
      leave: attendance.filter(a => a.status === 'leave').length,
      total: attendance.length,
    };

    res.status(200).json({
      success: true,
      message: 'Monthly attendance retrieved successfully',
      data: {
        month: monthNum,
        year: yearNum,
        attendance,
        stats,
      },
    });
  } catch (error) {
    console.error('Error fetching monthly attendance:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching monthly attendance',
      error: error.message,
    });
  }
};
