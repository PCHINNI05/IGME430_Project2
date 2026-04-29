const mongoose = require('mongoose');

const BankAccountSchema = new mongoose.Schema({
  owner: {
    type: mongoose.Schema.ObjectId,
    required: true,
    ref: 'Account',
  },

  accountType: {
    type: String,
    required: true,
    enum: ['checking', 'savings'],
  },

  balance: {
    type: Number,
    default: 0,
  },

  active: {
    type: Boolean,
    default: true,
  },

  createdDate: {
    type: Date,
    default: Date.now,
  },
});

BankAccountSchema.statics.toAPI = (doc) => ({
  _id: doc._id,
  accountType: doc.accountType,
  balance: doc.balance,
  active: doc.active,
  createdDate: doc.createdDate,
});

const BankAccountModel = mongoose.model('BankAccount', BankAccountSchema);

module.exports = BankAccountModel;