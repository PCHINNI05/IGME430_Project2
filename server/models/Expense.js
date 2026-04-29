const mongoose = require('mongoose');

const ExpenseSchema = new mongoose.Schema({
  owner: {
    type: mongoose.Schema.ObjectId,
    required: true,
    ref: 'Account',
  },

  amount: {
    type: Number,
    required: true,
  },

  category: {
    type: String,
    required: true,
    trim: true,
  },

  description: {
    type: String,
    trim: true,
    default: '',
  },

  expenseDate: {
    type: Date,
    default: Date.now,
  },

  createdDate: {
    type: Date,
    default: Date.now,
  },
});

ExpenseSchema.statics.toAPI = (doc) => ({
  _id: doc._id,
  amount: doc.amount,
  category: doc.category,
  description: doc.description,
  expenseDate: doc.expenseDate,
  createdDate: doc.createdDate,
});

const ExpenseModel = mongoose.model('Expense', ExpenseSchema);

module.exports = ExpenseModel;