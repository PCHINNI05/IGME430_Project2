const models = require('../models');

const {
  Account,
  BankAccount,
  Budget,
  Expense,
} = models;

const budgetCategories = [
  'Food',
  'Shopping',
  'Transportation',
  'Entertainment',
  'School',
  'Bills',
  'Other',
];

const defaultCategoryAllocations = [
  { category: 'Food', percent: 25 },
  { category: 'Shopping', percent: 15 },
  { category: 'Transportation', percent: 15 },
  { category: 'Entertainment', percent: 10 },
  { category: 'School', percent: 10 },
  { category: 'Bills', percent: 20 },
  { category: 'Other', percent: 5 },
];

const appPage = (req, res) => res.render('app', {
  username: req.session.account.username,
});

const budgetPage = (req, res) => res.render('app', {
  username: req.session.account.username,
});

const manageAccountPage = (req, res) => res.render('app', {
  username: req.session.account.username,
});

const getPremiumStatus = async (ownerId) => {
  const account = await Account.findById(ownerId).exec();

  if (!account) {
    return false;
  }

  return !!account.isPremium;
};

const getCurrentMonthKey = () => {
  const now = new Date();
  const month = `${now.getMonth() + 1}`.padStart(2, '0');

  return `${now.getFullYear()}-${month}`;
};

const getMonthDateRange = () => {
  const now = new Date();
  const startDate = new Date(now.getFullYear(), now.getMonth(), 1);
  const endDate = new Date(now.getFullYear(), now.getMonth() + 1, 1);

  return { startDate, endDate };
};

const normalizeAllocations = (allocations = []) => budgetCategories.map((category) => {
  const savedAllocation = allocations.find((allocation) => allocation.category === category);

  if (savedAllocation) {
    return {
      category,
      percent: savedAllocation.percent,
    };
  }

  const defaultAllocation = defaultCategoryAllocations.find(
    (allocation) => allocation.category === category,
  );

  return defaultAllocation;
});

const buildBudgetPayload = async (ownerId) => {
  const monthKey = getCurrentMonthKey();
  const { startDate, endDate } = getMonthDateRange();
  const isPremium = await getPremiumStatus(ownerId);

  let budget = await Budget.findOne({
    owner: ownerId,
    monthKey,
  }).exec();

  if (!budget) {
    budget = new Budget({
      owner: ownerId,
      monthKey,
      limit: 0,
      categoryAllocations: defaultCategoryAllocations,
    });

    await budget.save();
  }

  const expenses = await Expense.find({
    owner: ownerId,
    expenseDate: {
      $gte: startDate,
      $lt: endDate,
    },
  }).sort({ expenseDate: -1, createdDate: -1 }).exec();

  const totalSpent = expenses.reduce((total, expense) => total + expense.amount, 0);
  const remaining = budget.limit - totalSpent;

  let status = 'No Budget Set';

  if (budget.limit > 0) {
    const usage = totalSpent / budget.limit;

    if (usage >= 1) {
      status = 'Over Budget';
    } else if (usage >= 0.75) {
      status = 'Getting Close';
    } else {
      status = 'On Track';
    }
  }

  const categoryTotals = expenses.reduce((totals, expense) => {
    const currentTotal = totals[expense.category] || 0;

    return {
      ...totals,
      [expense.category]: currentTotal + expense.amount,
    };
  }, {});

  const categoryAllocations = budget.categoryAllocations.length > 0
    ? normalizeAllocations(budget.categoryAllocations)
    : defaultCategoryAllocations;

  const categoryBudgetDetails = categoryAllocations.map((allocation) => {
    const allocatedAmount = budget.limit * (allocation.percent / 100);
    const spent = categoryTotals[allocation.category] || 0;

    return {
      category: allocation.category,
      percent: allocation.percent,
      allocatedAmount,
      spent,
      remaining: allocatedAmount - spent,
    };
  });

  return {
    isPremium,
    budget: {
      ...Budget.toAPI(budget),
      categoryAllocations,
    },
    expenses: expenses.map((expense) => Expense.toAPI(expense)),
    totalSpent,
    remaining,
    status,
    categoryTotals,
    categoryBudgetDetails,
  };
};

const getAccounts = async (req, res) => {
  try {
    const accounts = await BankAccount.find({
      owner: req.session.account._id,
    }).exec();

    const isPremium = await getPremiumStatus(req.session.account._id);

    return res.json({
      isPremium,
      accounts: accounts.map((account) => BankAccount.toAPI(account)),
    });
  } catch {
    return res.status(500).json({
      error: 'An error occurred while getting your accounts.',
    });
  }
};

const createAccount = async (req, res) => {
  const { accountType } = req.body;

  if (!accountType || !['checking', 'savings'].includes(accountType)) {
    return res.status(400).json({
      error: 'A valid account type is required.',
    });
  }

  try {
    const existingAccount = await BankAccount.findOne({
      owner: req.session.account._id,
      accountType,
    }).exec();

    if (existingAccount) {
      return res.status(400).json({
        error: `You already have an active ${accountType} account.`,
      });
    }

    const accountData = {
      owner: req.session.account._id,
      accountType,
      balance: 0,
      active: true,
    };

    const newAccount = new BankAccount(accountData);
    await newAccount.save();

    return res.status(201).json({
      message: `${accountType} account created successfully.`,
      account: BankAccount.toAPI(newAccount),
    });
  } catch {
    return res.status(500).json({
      error: 'An error occurred while creating your account.',
    });
  }
};

const depositCash = async (req, res) => {
  const { amount } = req.body;
  const depositAmount = Number(amount);

  if (!amount || Number.isNaN(depositAmount) || depositAmount <= 0) {
    return res.status(400).json({
      error: 'Please enter a valid deposit amount.',
    });
  }

  try {
    const checkingAccount = await BankAccount.findOne({
      owner: req.session.account._id,
      accountType: 'checking',
    }).exec();

    if (!checkingAccount) {
      return res.status(400).json({
        error: 'You need to create a checking account before depositing cash.',
      });
    }

    checkingAccount.balance += depositAmount;
    await checkingAccount.save();

    return res.json({
      message: 'Cash deposited successfully.',
      account: BankAccount.toAPI(checkingAccount),
    });
  } catch {
    return res.status(500).json({
      error: 'An error occurred while depositing cash.',
    });
  }
};

const transferFunds = async (req, res) => {
  const { fromAccountType, toAccountType, amount } = req.body;
  const transferAmount = Number(amount);

  if (!['checking', 'savings'].includes(fromAccountType)
    || !['checking', 'savings'].includes(toAccountType)) {
    return res.status(400).json({
      error: 'Please select valid accounts for the transfer.',
    });
  }

  if (fromAccountType === toAccountType) {
    return res.status(400).json({
      error: 'You cannot transfer money to the same account.',
    });
  }

  if (!amount || Number.isNaN(transferAmount) || transferAmount <= 0) {
    return res.status(400).json({
      error: 'Please enter a valid transfer amount.',
    });
  }

  try {
    const fromAccount = await BankAccount.findOne({
      owner: req.session.account._id,
      accountType: fromAccountType,
    }).exec();

    const toAccount = await BankAccount.findOne({
      owner: req.session.account._id,
      accountType: toAccountType,
    }).exec();

    if (!fromAccount || !toAccount) {
      return res.status(400).json({
        error: 'Both accounts must exist before making a transfer.',
      });
    }

    if (fromAccount.balance < transferAmount) {
      return res.status(400).json({
        error: 'Insufficient funds for this transfer.',
      });
    }

    fromAccount.balance -= transferAmount;
    toAccount.balance += transferAmount;

    await fromAccount.save();
    await toAccount.save();

    return res.json({
      message: 'Transfer completed successfully.',
      accounts: [
        BankAccount.toAPI(fromAccount),
        BankAccount.toAPI(toAccount),
      ],
    });
  } catch {
    return res.status(500).json({
      error: 'An error occurred while transferring funds.',
    });
  }
};

const getBudgetData = async (req, res) => {
  try {
    const budgetData = await buildBudgetPayload(req.session.account._id);

    return res.json(budgetData);
  } catch {
    return res.status(500).json({
      error: 'An error occurred while loading your budget.',
    });
  }
};

const setMonthlyBudget = async (req, res) => {
  const budgetLimit = Number(req.body.limit);

  if (Number.isNaN(budgetLimit) || budgetLimit < 0) {
    return res.status(400).json({
      error: 'Please enter a valid monthly budget.',
    });
  }

  try {
    const monthKey = getCurrentMonthKey();

    await Budget.findOneAndUpdate(
      {
        owner: req.session.account._id,
        monthKey,
      },
      {
        owner: req.session.account._id,
        monthKey,
        limit: budgetLimit,
        updatedDate: new Date(),
      },
      {
        upsert: true,
        runValidators: true,
      },
    ).exec();

    const budgetData = await buildBudgetPayload(req.session.account._id);

    return res.json({
      message: 'Monthly budget updated.',
      ...budgetData,
    });
  } catch {
    return res.status(500).json({
      error: 'An error occurred while saving your budget.',
    });
  }
};

const setCategoryAllocations = async (req, res) => {
  const isPremium = await getPremiumStatus(req.session.account._id);

  if (!isPremium) {
    return res.status(403).json({
      error: 'Category budget sliders are a premium feature.',
    });
  }

  const { categoryAllocations } = req.body;

  if (!Array.isArray(categoryAllocations)) {
    return res.status(400).json({
      error: 'Category allocations are required.',
    });
  }

  const cleanedAllocations = categoryAllocations.map((allocation) => ({
    category: allocation.category,
    percent: Number(allocation.percent),
  }));

  const includesInvalidCategory = cleanedAllocations.some(
    (allocation) => !budgetCategories.includes(allocation.category),
  );

  if (includesInvalidCategory) {
    return res.status(400).json({
      error: 'One or more budget categories are invalid.',
    });
  }

  const includesInvalidPercent = cleanedAllocations.some(
    (allocation) => Number.isNaN(allocation.percent)
      || allocation.percent < 0
      || allocation.percent > 100,
  );

  if (includesInvalidPercent) {
    return res.status(400).json({
      error: 'Each category percentage must be between 0 and 100.',
    });
  }

  const totalPercent = cleanedAllocations.reduce(
    (total, allocation) => total + allocation.percent,
    0,
  );

  if (totalPercent !== 100) {
    return res.status(400).json({
      error: 'Category percentages must add up to exactly 100%.',
    });
  }

  try {
    const monthKey = getCurrentMonthKey();

    const budget = await Budget.findOne({
      owner: req.session.account._id,
      monthKey,
    }).exec();

    if (!budget || budget.limit <= 0) {
      return res.status(400).json({
        error: 'Set a monthly budget before assigning category percentages.',
      });
    }

    budget.categoryAllocations = cleanedAllocations;
    budget.updatedDate = new Date();

    await budget.save();

    const budgetData = await buildBudgetPayload(req.session.account._id);

    return res.json({
      message: 'Category budget percentages updated.',
      ...budgetData,
    });
  } catch {
    return res.status(500).json({
      error: 'An error occurred while saving your category budgets.',
    });
  }
};

const addExpense = async (req, res) => {
  const amount = Number(req.body.amount);
  const { category, description, expenseDate } = req.body;

  if (Number.isNaN(amount) || amount <= 0) {
    return res.status(400).json({
      error: 'Please enter a valid expense amount.',
    });
  }

  if (!category || category.trim().length === 0) {
    return res.status(400).json({
      error: 'Please select an expense category.',
    });
  }

  if (!budgetCategories.includes(category)) {
    return res.status(400).json({
      error: 'Please select a valid expense category.',
    });
  }

  try {
    const newExpense = new Expense({
      owner: req.session.account._id,
      amount,
      category,
      description: description || '',
      expenseDate: expenseDate ? new Date(expenseDate) : new Date(),
    });

    await newExpense.save();

    const budgetData = await buildBudgetPayload(req.session.account._id);

    return res.status(201).json({
      message: 'Expense added.',
      ...budgetData,
    });
  } catch {
    return res.status(500).json({
      error: 'An error occurred while adding your expense.',
    });
  }
};

const togglePremium = async (req, res) => {
  try {
    const account = await Account.findById(req.session.account._id).exec();

    if (!account) {
      return res.status(404).json({
        error: 'Account not found.',
      });
    }

    account.isPremium = !account.isPremium;
    await account.save();

    req.session.account = Account.toAPI(account);

    return res.json({
      message: account.isPremium
        ? 'Premium features are now active.'
        : 'Premium features have been turned off.',
      isPremium: account.isPremium,
    });
  } catch {
    return res.status(500).json({
      error: 'An error occurred while updating premium status.',
    });
  }
};

module.exports = {
  appPage,
  budgetPage,
  manageAccountPage,
  getAccounts,
  createAccount,
  depositCash,
  transferFunds,
  getBudgetData,
  setMonthlyBudget,
  setCategoryAllocations,
  addExpense,
  togglePremium,
};