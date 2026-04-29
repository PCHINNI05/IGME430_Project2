const mongoose = require('mongoose');

const BudgetSchema = new mongoose.Schema({
  owner: {
    type: mongoose.Schema.ObjectId,
    required: true,
    ref: 'Account',
  },

  monthKey: {
    type: String,
    required: true,
  },

  limit: {
    type: Number,
    required: true,
    default: 0,
  },

  categoryAllocations: {
    type: [{
      category: {
        type: String,
        required: true,
        trim: true,
      },

      percent: {
        type: Number,
        required: true,
        min: 0,
        max: 100,
      },
    }],
    default: [],
  },

  updatedDate: {
    type: Date,
    default: Date.now,
  },
});

BudgetSchema.index({ owner: 1, monthKey: 1 }, { unique: true });

BudgetSchema.statics.toAPI = (doc) => ({
  _id: doc._id,
  monthKey: doc.monthKey,
  limit: doc.limit,
  categoryAllocations: doc.categoryAllocations,
  updatedDate: doc.updatedDate,
});

const BudgetModel = mongoose.model('Budget', BudgetSchema);

module.exports = BudgetModel;