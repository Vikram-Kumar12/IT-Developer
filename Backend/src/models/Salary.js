const mongoose = require('mongoose');

const salarySchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User ID is required'],
    },
    baseSalary: {
      type: Number,
      required: [true, 'Base salary is required'],
      default: 0,
    },
    bonus: {
      type: Number,
      default: 0,
    },
    month: {
      type: Number,
      required: [true, 'Month is required'],
      min: 1,
      max: 12,
    },
    year: {
      type: Number,
      required: [true, 'Year is required'],
    },
    paidOn: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

// Method to compute total salary
salarySchema.methods.getTotalSalary = function () {
  return this.baseSalary + this.bonus;
};

// Virtual for total salary
salarySchema.virtual('totalSalary').get(function () {
  return this.baseSalary + this.bonus;
});

module.exports = mongoose.model('Salary', salarySchema);
