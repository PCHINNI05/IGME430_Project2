const React = require('react');
const { useEffect, useState } = React;
const { createRoot } = require('react-dom/client');

const helper = require('./helper.js');

const formatMoney = (amount) => `$${(Number(amount) || 0).toFixed(2)}`;

const AccountCard = ({
  accountType,
  account,
  onCreate,
  onDeposit,
  isPremium,
}) => {
  const [depositAmount, setDepositAmount] = useState('');
  const [showDepositForm, setShowDepositForm] = useState(false);

  const isSavings = accountType === 'savings';
  const displayName = isSavings ? 'Savings Account' : 'Checking Account';
  const standardRate = '0.25% APY';
  const premiumRate = '4.00% APY';
  const currentRate = isPremium ? premiumRate : standardRate;

  const handleDepositSubmit = (e) => {
    e.preventDefault();

    onDeposit(depositAmount);
    setDepositAmount('');
    setShowDepositForm(false);
  };

  if (!account) {
    return (
      <section className="accountCard inactiveAccount">
        <div>
          <div className="accountHeadingRow">
            <div>
              <p className="eyebrow">{accountType}</p>
              <h2>{displayName}</h2>
            </div>

            {isSavings && (
              <span className="featurePill">
                {isPremium ? 'High-Yield Ready' : 'Premium Upgrade Available'}
              </span>
            )}
          </div>

          <p className="accountStatus">Inactive</p>

          <p>
            You do not have a {accountType} account yet. Create one to start
            tracking your balance and future activity.
          </p>

          {isSavings && (
            <div className="rateInfo">
              <p className="rateLabel">
                {isPremium ? 'Premium Savings Rate' : 'Standard Savings Rate'}
              </p>
              <p className="rateValue">{currentRate}</p>

              {!isPremium ? (
                <div className="premiumCallout">
                  <p className="premiumCalloutTitle">
                    Upgrade to High-Yield Savings
                  </p>
                  <p>
                    Premium members earn{' '}
                    <span className="premiumRate">{premiumRate}</span> on
                    savings balances.
                  </p>
                </div>
              ) : (
                <div className="premiumCallout">
                  <p className="premiumCalloutTitle">
                    High-Yield Savings Active
                  </p>
                  <p>
                    Once you create a savings account, it will earn{' '}
                    <span className="premiumRate">{premiumRate}</span>.
                  </p>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="accountCardActions">
          <button
            className="accountButton"
            type="button"
            onClick={() => onCreate(accountType)}
          >
            Create {displayName}
          </button>

          {isSavings && !isPremium && (
            <a className="secondaryAccountButton" href="/manage-account">
              View Premium Benefits
            </a>
          )}
        </div>
      </section>
    );
  }

  return (
    <section className="accountCard activeAccount">
      <div>
        <div className="accountHeadingRow">
          <div>
            <p className="eyebrow">{accountType}</p>
            <h2>{displayName}</h2>
          </div>

          {isSavings && (
            <span className="featurePill">
              {isPremium ? 'High-Yield Active' : 'Premium Upgrade Available'}
            </span>
          )}
        </div>

        <p className="accountStatus active">Active</p>

        {isSavings ? (
          <>
            <div className="accountTags">
              <span className="accountTag">
                {isPremium ? 'High-Yield Savings' : 'Standard Savings'}
              </span>
              <span className={isPremium ? 'accountTag' : 'accountTag muted'}>
                {isPremium ? '4.00% APY' : 'Low Rate'}
              </span>
            </div>

            <p className="balanceLabel">Current Balance</p>
            <p className="balanceAmount">{formatMoney(account.balance)}</p>

            <div className="rateInfo">
              <p className="rateLabel">Current Rate</p>
              <p className="rateValue">{currentRate}</p>
            </div>

            {!isPremium ? (
              <div className="premiumCallout">
                <p className="premiumCalloutTitle">
                  Upgrade to High-Yield Savings
                </p>
                <p>
                  Your current savings account is on the standard rate. Upgrade
                  to Premium to earn{' '}
                  <span className="premiumRate">{premiumRate}</span>.
                </p>

                <a className="secondaryAccountButton" href="/manage-account">
                  Upgrade to Premium
                </a>
              </div>
            ) : (
              <div className="premiumCallout">
                <p className="premiumCalloutTitle">
                  High-Yield Savings Active
                </p>
                <p>
                  Your savings account is earning{' '}
                  <span className="premiumRate">{premiumRate}</span>.
                </p>
              </div>
            )}
          </>
        ) : (
          <>
            <p className="balanceLabel">Current Balance</p>
            <p className="balanceAmount">{formatMoney(account.balance)}</p>

            <div className="accountCardActions">
              {!showDepositForm ? (
                <button
                  className="accountButton"
                  type="button"
                  onClick={() => setShowDepositForm(true)}
                >
                  Deposit Cash
                </button>
              ) : (
                <form className="inlineMoneyForm" onSubmit={handleDepositSubmit}>
                  <label htmlFor="depositAmount">Deposit Amount</label>
                  <input
                    id="depositAmount"
                    type="number"
                    min="0.01"
                    step="0.01"
                    value={depositAmount}
                    onChange={(e) => setDepositAmount(e.target.value)}
                    placeholder="0.00"
                  />

                  <div className="formButtonRow">
                    <button className="accountButton" type="submit">
                      Submit Deposit
                    </button>

                    <button
                      className="secondarySmallButton"
                      type="button"
                      onClick={() => {
                        setShowDepositForm(false);
                        setDepositAmount('');
                      }}
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}
            </div>
          </>
        )}
      </div>
    </section>
  );
};

const TransferPanel = ({ hasChecking, hasSavings, onTransfer }) => {
  const [showTransferForm, setShowTransferForm] = useState(false);
  const [fromAccountType, setFromAccountType] = useState('checking');
  const [toAccountType, setToAccountType] = useState('savings');
  const [amount, setAmount] = useState('');

  const canTransfer = hasChecking && hasSavings;

  const handleTransferSubmit = (e) => {
    e.preventDefault();

    onTransfer({
      fromAccountType,
      toAccountType,
      amount,
    });

    setAmount('');
    setShowTransferForm(false);
  };

  const swapAccounts = () => {
    setFromAccountType(toAccountType);
    setToAccountType(fromAccountType);
  };

  return (
    <section className="transferPanel">
      <div>
        <p className="eyebrow">Transfer</p>
        <h2>Move Money Between Accounts</h2>
        <p>
          Transfer funds between your checking and savings accounts once both
          accounts are active.
        </p>
      </div>

      {!canTransfer && (
        <p className="transferWarning">
          Create both a checking account and a savings account to enable
          transfers.
        </p>
      )}

      {canTransfer && !showTransferForm && (
        <button
          className="transferButton"
          type="button"
          onClick={() => setShowTransferForm(true)}
        >
          Transfer Between Accounts
        </button>
      )}

      {canTransfer && showTransferForm && (
        <form className="transferForm" onSubmit={handleTransferSubmit}>
          <div className="transferFields">
            <div>
              <label htmlFor="fromAccountType">From</label>
              <select
                id="fromAccountType"
                value={fromAccountType}
                onChange={(e) => {
                  const selected = e.target.value;
                  setFromAccountType(selected);
                  setToAccountType(selected === 'checking' ? 'savings' : 'checking');
                }}
              >
                <option value="checking">Checking</option>
                <option value="savings">Savings</option>
              </select>
            </div>

            <button
              className="swapButton"
              type="button"
              onClick={swapAccounts}
              aria-label="Swap transfer direction"
            >
              ↔
            </button>

            <div>
              <label htmlFor="toAccountType">To</label>
              <select
                id="toAccountType"
                value={toAccountType}
                onChange={(e) => {
                  const selected = e.target.value;
                  setToAccountType(selected);
                  setFromAccountType(selected === 'checking' ? 'savings' : 'checking');
                }}
              >
                <option value="savings">Savings</option>
                <option value="checking">Checking</option>
              </select>
            </div>

            <div>
              <label htmlFor="transferAmount">Amount</label>
              <input
                id="transferAmount"
                type="number"
                min="0.01"
                step="0.01"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0.00"
              />
            </div>
          </div>

          <div className="formButtonRow">
            <button className="transferButton" type="submit">
              Submit Transfer
            </button>

            <button
              className="secondarySmallButton"
              type="button"
              onClick={() => {
                setShowTransferForm(false);
                setAmount('');
                setFromAccountType('checking');
                setToAccountType('savings');
              }}
            >
              Cancel
            </button>
          </div>
        </form>
      )}
    </section>
  );
};

const DashboardPage = () => {
  const [accounts, setAccounts] = useState([]);
  const [isPremium, setIsPremium] = useState(false);
  const [loading, setLoading] = useState(true);

  const loadAccounts = async () => {
    try {
      const response = await fetch('/getAccounts');
      const result = await response.json();

      if (result.error) {
        helper.handleError(result.error);
        return;
      }

      setAccounts(result.accounts);
      setIsPremium(result.isPremium);
    } catch (err) {
      helper.handleError('Unable to load account information.');
    } finally {
      setLoading(false);
    }
  };

  const createAccount = async (accountType) => {
    await helper.sendPost('/createAccount', { accountType }, () => {
      loadAccounts();
    });
  };

  const depositCash = async (amount) => {
    await helper.sendPost('/depositCash', { amount }, () => {
      loadAccounts();
    });
  };

  const transferFunds = async ({ fromAccountType, toAccountType, amount }) => {
    await helper.sendPost('/transferFunds', {
      fromAccountType,
      toAccountType,
      amount,
    }, () => {
      loadAccounts();
    });
  };

  useEffect(() => {
    loadAccounts();
  }, []);

  const checkingAccount = accounts.find((account) => account.accountType === 'checking');
  const savingsAccount = accounts.find((account) => account.accountType === 'savings');

  return (
    <main className="dashboard">
      <section className="dashboardHeader">
        <p className="eyebrow">IGME Bank</p>
        <h1>Account Dashboard</h1>
        <p>
          View your checking and savings accounts in one place. Deposit cash into
          your checking account, move money between accounts, and keep track of
          where your balance stands.
        </p>
      </section>

      {loading ? (
        <section className="pageHeaderCard">
          <p>Loading your account information...</p>
        </section>
      ) : (
        <>
          <section className="accountGrid">
            <AccountCard
              accountType="checking"
              account={checkingAccount}
              onCreate={createAccount}
              onDeposit={depositCash}
              isPremium={isPremium}
            />

            <AccountCard
              accountType="savings"
              account={savingsAccount}
              onCreate={createAccount}
              onDeposit={depositCash}
              isPremium={isPremium}
            />
          </section>

          <TransferPanel
            hasChecking={!!checkingAccount}
            hasSavings={!!savingsAccount}
            onTransfer={transferFunds}
          />
        </>
      )}
    </main>
  );
};

const budgetCategories = [
  'Food',
  'Shopping',
  'Transportation',
  'Entertainment',
  'School',
  'Bills',
  'Other',
];

const BudgetSummaryCard = ({ label, value, subtext }) => (
  <section className="budgetSummaryCard">
    <p>{label}</p>
    <h2>{value}</h2>
    {subtext && <span>{subtext}</span>}
  </section>
);

const BudgetSetupForm = ({ currentLimit, onSave }) => {
  const [limit, setLimit] = useState(currentLimit || '');

  useEffect(() => {
    setLimit(currentLimit || '');
  }, [currentLimit]);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(limit);
  };

  return (
    <section className="budgetToolCard">
      <p className="eyebrow">Monthly Limit</p>
      <h2>Set Your Budget</h2>
      <p>
        Choose the most you want to spend this month. Expenses you add below
        will count against this limit.
      </p>

      <form className="budgetForm" onSubmit={handleSubmit}>
        <label htmlFor="budgetLimit">Monthly Budget</label>
        <input
          id="budgetLimit"
          type="number"
          min="0"
          step="0.01"
          value={limit}
          onChange={(e) => setLimit(e.target.value)}
          placeholder="800.00"
        />

        <button className="accountButton" type="submit">
          Save Budget
        </button>
      </form>
    </section>
  );
};

const ExpenseForm = ({ onAddExpense }) => {
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('Food');
  const [description, setDescription] = useState('');
  const [expenseDate, setExpenseDate] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();

    onAddExpense({
      amount,
      category,
      description,
      expenseDate,
    });

    setAmount('');
    setCategory('Food');
    setDescription('');
    setExpenseDate('');
  };

  return (
    <section className="budgetToolCard">
      <p className="eyebrow">Expense Log</p>
      <h2>Add an Expense</h2>
      <p>
        Log purchases manually so your monthly budget reflects your real
        spending.
      </p>

      <form className="budgetForm" onSubmit={handleSubmit}>
        <label htmlFor="expenseAmount">Amount</label>
        <input
          id="expenseAmount"
          type="number"
          min="0.01"
          step="0.01"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          placeholder="25.00"
        />

        <label htmlFor="expenseCategory">Category</label>
        <select
          id="expenseCategory"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        >
          {budgetCategories.map((budgetCategory) => (
            <option key={budgetCategory} value={budgetCategory}>
              {budgetCategory}
            </option>
          ))}
        </select>

        <label htmlFor="expenseDescription">Description</label>
        <input
          id="expenseDescription"
          type="text"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Groceries, gas, coffee..."
        />

        <label htmlFor="expenseDate">Date</label>
        <input
          id="expenseDate"
          type="date"
          value={expenseDate}
          onChange={(e) => setExpenseDate(e.target.value)}
        />

        <button className="accountButton" type="submit">
          Add Expense
        </button>
      </form>
    </section>
  );
};

const CategoryTotals = ({ categoryTotals }) => {
  const entries = Object.entries(categoryTotals);

  return (
    <section className="budgetToolCard">
      <p className="eyebrow">Categories</p>
      <h2>Spending by Category</h2>

      {entries.length === 0 ? (
        <p>No expenses have been added yet.</p>
      ) : (
        <div className="categoryList">
          {entries.map(([category, total]) => (
            <div className="categoryRow" key={category}>
              <span>{category}</span>
              <strong>{formatMoney(total)}</strong>
            </div>
          ))}
        </div>
      )}
    </section>
  );
};

const RecentExpenses = ({ expenses }) => (
  <section className="budgetToolCard">
    <p className="eyebrow">Activity</p>
    <h2>Recent Expenses</h2>

    {expenses.length === 0 ? (
      <p>No expenses have been added yet.</p>
    ) : (
      <div className="expenseList">
        {expenses.slice(0, 8).map((expense) => (
          <div className="expenseRow" key={expense._id}>
            <div>
              <strong>{expense.description || expense.category}</strong>
              <span>
                {expense.category}
                {' • '}
                {new Date(expense.expenseDate).toLocaleDateString()}
              </span>
            </div>

            <p>{formatMoney(expense.amount)}</p>
          </div>
        ))}
      </div>
    )}
  </section>
);

const CategoryBudgetSliders = ({
  budgetLimit,
  categoryAllocations,
  categoryBudgetDetails,
  onSaveAllocations,
  premiumPillText,
}) => {
  const [allocations, setAllocations] = useState(categoryAllocations || []);

  useEffect(() => {
    setAllocations(categoryAllocations || []);
  }, [categoryAllocations]);

  const totalPercent = allocations.reduce(
    (total, allocation) => total + Number(allocation.percent),
    0,
  );

  const updateAllocation = (category, percent) => {
    setAllocations(allocations.map((allocation) => {
      if (allocation.category === category) {
        return {
          ...allocation,
          percent: Number(percent),
        };
      }

      return allocation;
    }));
  };

  const getCategoryDetail = (category) => (
    categoryBudgetDetails.find((detail) => detail.category === category)
  );

  const handleSubmit = (e) => {
    e.preventDefault();
    onSaveAllocations(allocations);
  };

  if (budgetLimit <= 0) {
    return (
      <section className="budgetToolCard">
        <div className="premiumHeaderRow">
          <div>
            <p className="eyebrow">Premium Budgeting</p>
            <h2>Category Budget Sliders</h2>
          </div>
          <span className="featurePill">{premiumPillText}</span>
        </div>

        <p>
          Set a monthly budget first, then divide it across your spending
          categories.
        </p>
      </section>
    );
  }

  return (
    <section className="budgetToolCard categoryBudgetCard">
      <div className="premiumHeaderRow">
        <div>
          <p className="eyebrow">Premium Budgeting</p>
          <h2>Category Budget Sliders</h2>
        </div>
        <span className="featurePill">{premiumPillText}</span>
      </div>

      <p>
        Split your monthly budget by category. Your percentages need to add up
        to 100% before saving.
      </p>

      <form className="categorySliderForm" onSubmit={handleSubmit}>
        <div className={`allocationTotal ${totalPercent === 100 ? 'valid' : 'invalid'}`}>
          <strong>{totalPercent}% allocated</strong>
          <span>
            {totalPercent === 100
              ? 'Ready to save'
              : `${100 - totalPercent}% remaining`}
          </span>
        </div>

        {allocations.map((allocation) => {
          const detail = getCategoryDetail(allocation.category);
          const allocatedAmount = budgetLimit * (allocation.percent / 100);

          return (
            <div className="categorySliderRow" key={allocation.category}>
              <div className="sliderLabelRow">
                <label htmlFor={`${allocation.category}Slider`}>
                  {allocation.category}
                </label>

                <span>
                  {allocation.percent}% · {formatMoney(allocatedAmount)}
                </span>
              </div>

              <input
                id={`${allocation.category}Slider`}
                type="range"
                min="0"
                max="100"
                step="5"
                value={allocation.percent}
                onChange={(e) => updateAllocation(
                  allocation.category,
                  e.target.value,
                )}
              />

              {detail && (
                <p className="categorySliderMeta">
                  {formatMoney(detail.spent)} spent ·{' '}
                  {formatMoney(detail.remaining)} left
                </p>
              )}
            </div>
          );
        })}

        <button
          className="accountButton"
          type="submit"
          disabled={totalPercent !== 100}
        >
          Save Category Budgets
        </button>
      </form>
    </section>
  );
};

const PremiumBudgetPrompt = ({ premiumPillText }) => (
  <section className="budgetToolCard categoryBudgetCard">
    <div className="premiumHeaderRow">
      <div>
        <p className="eyebrow">Premium Budgeting</p>
        <h2>Category Budget Sliders</h2>
      </div>
      <span className="featurePill">{premiumPillText}</span>
    </div>

    <p>
      Upgrade to Premium to split your monthly budget across categories like
      food, shopping, transportation, entertainment, school, and bills.
    </p>

    <a className="secondaryAccountButton" href="/manage-account">
      View Premium Options
    </a>
  </section>
);

const PremiumInsightsCard = ({
  isPremium,
  categoryBudgetDetails,
  premiumPillText,
}) => {
  if (!isPremium) {
    return (
      <section className="budgetToolCard premiumInsightsCard">
        <div className="premiumHeaderRow">
          <div>
            <p className="eyebrow">Premium Insights</p>
            <h2>Category Spending Insights</h2>
          </div>
          <span className="featurePill">{premiumPillText}</span>
        </div>

        <p>
          Upgrade to Premium to see which categories are over or under budget
          and by how much.
        </p>

        <a className="secondaryAccountButton" href="/manage-account">
          View Premium Options
        </a>
      </section>
    );
  }

  if (!categoryBudgetDetails || categoryBudgetDetails.length === 0) {
    return (
      <section className="budgetToolCard premiumInsightsCard">
        <div className="premiumHeaderRow">
          <div>
            <p className="eyebrow">Premium Insights</p>
            <h2>Category Spending Insights</h2>
          </div>
          <span className="featurePill">{premiumPillText}</span>
        </div>

        <p>
          Set a monthly budget and category percentages to see your spending
          insights.
        </p>
      </section>
    );
  }

  return (
    <section className="budgetToolCard premiumInsightsCard">
      <div className="premiumHeaderRow">
        <div>
          <p className="eyebrow">Premium Insights</p>
          <h2>Category Spending Insights</h2>
        </div>
        <span className="featurePill">{premiumPillText}</span>
      </div>

      <p>
        See how your spending compares to the category budgets you set for this
        month.
      </p>

      <div className="insightsList">
        {categoryBudgetDetails.map((detail) => {
          const difference = detail.spent - detail.allocatedAmount;
          const isOver = difference > 0;
          const isExact = difference === 0;
          const insightClass = isOver ? 'over' : 'under';
          const statusText = isExact
            ? 'Exactly on budget'
            : `${isOver ? 'Over' : 'Under'} by ${formatMoney(Math.abs(difference))}`;

          return (
            <div className={`insightRow ${isExact ? 'even' : insightClass}`} key={detail.category}>
              <div>
                <strong>{detail.category}</strong>
                <span>
                  {formatMoney(detail.spent)} spent of{' '}
                  {formatMoney(detail.allocatedAmount)}
                </span>
              </div>

              <p>{statusText}</p>
            </div>
          );
        })}
      </div>
    </section>
  );
};

const BudgetPage = () => {
  const [budgetData, setBudgetData] = useState({
    isPremium: false,
    budget: {
      limit: 0,
      monthKey: '',
      categoryAllocations: [],
    },
    expenses: [],
    totalSpent: 0,
    remaining: 0,
    status: 'No Budget Set',
    categoryTotals: {},
    categoryBudgetDetails: [],
  });

  const [loading, setLoading] = useState(true);

  const loadBudgetData = async () => {
    try {
      const response = await fetch('/getBudgetData');
      const result = await response.json();

      if (result.error) {
        helper.handleError(result.error);
        return;
      }

      setBudgetData(result);
    } catch (err) {
      helper.handleError('Unable to load budget information.');
    } finally {
      setLoading(false);
    }
  };

  const saveBudget = async (limit) => {
    await helper.sendPost('/setMonthlyBudget', { limit }, (result) => {
      if (!result.error) {
        setBudgetData(result);
      }
    });
  };

  const saveCategoryAllocations = async (categoryAllocations) => {
    await helper.sendPost('/setCategoryAllocations', { categoryAllocations }, (result) => {
      if (!result.error) {
        setBudgetData(result);
      }
    });
  };

  const addExpense = async (expense) => {
    await helper.sendPost('/addExpense', expense, (result) => {
      if (!result.error) {
        setBudgetData(result);
      }
    });
  };

  useEffect(() => {
    loadBudgetData();
  }, []);

  const budgetLimit = budgetData.budget.limit || 0;
  const totalSpent = budgetData.totalSpent || 0;
  const remaining = budgetData.remaining || 0;
  const premiumPillText = budgetData.isPremium
    ? 'Premium Active'
    : 'Premium Upgrade Available';

  return (
    <main className="dashboard">
      <section className="pageHeaderCard">
        <p className="eyebrow">Budget</p>
        <h1>Budget Planner</h1>
        <p>
          Set a monthly spending limit, log expenses as they happen, and see how
          much room you have left before the month gets away from you.
        </p>
      </section>

      {loading ? (
        <section className="pageHeaderCard">
          <p>Loading your budget...</p>
        </section>
      ) : (
        <>
          <section className="budgetSummaryGrid">
            <BudgetSummaryCard
              label="Monthly Budget"
              value={formatMoney(budgetLimit)}
              subtext={budgetData.budget.monthKey}
            />

            <BudgetSummaryCard
              label="Spent So Far"
              value={formatMoney(totalSpent)}
              subtext={budgetData.status}
            />

            <BudgetSummaryCard
              label="Remaining"
              value={formatMoney(remaining)}
              subtext={remaining < 0 ? 'Over your limit' : 'Available this month'}
            />
          </section>

          <section className={`budgetStatusBar ${budgetData.status.replaceAll(' ', '').toLowerCase()}`}>
            <strong>{budgetData.status}</strong>
            <span>
              {budgetLimit > 0
                ? `${formatMoney(totalSpent)} spent out of ${formatMoney(budgetLimit)}`
                : 'Set a monthly budget to start tracking your progress.'}
            </span>
          </section>

          <section className="budgetMainGrid">
            <BudgetSetupForm
              currentLimit={budgetLimit}
              onSave={saveBudget}
            />

            <ExpenseForm onAddExpense={addExpense} />
          </section>

          {budgetData.isPremium ? (
            <CategoryBudgetSliders
              budgetLimit={budgetLimit}
              categoryAllocations={budgetData.budget.categoryAllocations}
              categoryBudgetDetails={budgetData.categoryBudgetDetails}
              onSaveAllocations={saveCategoryAllocations}
              premiumPillText={premiumPillText}
            />
          ) : (
            <PremiumBudgetPrompt premiumPillText={premiumPillText} />
          )}

          <section className="budgetMainGrid">
            <CategoryTotals categoryTotals={budgetData.categoryTotals} />
            <RecentExpenses expenses={budgetData.expenses} />
          </section>

          <PremiumInsightsCard
            isPremium={budgetData.isPremium}
            categoryBudgetDetails={budgetData.categoryBudgetDetails}
            premiumPillText={premiumPillText}
          />
        </>
      )}
    </main>
  );
};

const ChangePasswordCard = () => {
  const [currentPass, setCurrentPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const [newPass2, setNewPass2] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const handlePasswordChange = async (e) => {
    e.preventDefault();

    await helper.sendPost('/changePassword', {
      currentPass,
      newPass,
      newPass2,
    }, (result) => {
      if (!result.error) {
        setCurrentPass('');
        setNewPass('');
        setNewPass2('');
        setSuccessMessage(result.message);
      }
    });
  };

  return (
    <section className="pageHeaderCard changePasswordCard">
      <p className="eyebrow">Security</p>
      <h1>Change Password</h1>
      <p>
        Update your password using your current login credentials. Your new
        password will be securely hashed before it is saved.
      </p>

      <form className="budgetForm" onSubmit={handlePasswordChange}>
        <label htmlFor="currentPass">Current Password</label>
        <input
          id="currentPass"
          type="password"
          value={currentPass}
          onChange={(e) => {
            setCurrentPass(e.target.value);
            setSuccessMessage('');
          }}
        />

        <label htmlFor="newPass">New Password</label>
        <input
          id="newPass"
          type="password"
          value={newPass}
          onChange={(e) => {
            setNewPass(e.target.value);
            setSuccessMessage('');
          }}
        />

        <label htmlFor="newPass2">Confirm New Password</label>
        <input
          id="newPass2"
          type="password"
          value={newPass2}
          onChange={(e) => {
            setNewPass2(e.target.value);
            setSuccessMessage('');
          }}
        />

        <button className="accountButton" type="submit">
          Change Password
        </button>
      </form>

      {successMessage && (
        <p className="successMessage">{successMessage}</p>
      )}
    </section>
  );
};

const ManageAccountPage = () => {
  const [isPremium, setIsPremium] = useState(false);
  const [loading, setLoading] = useState(true);

  const loadPremiumStatus = async () => {
    try {
      const response = await fetch('/getAccounts');
      const result = await response.json();

      if (result.error) {
        helper.handleError(result.error);
        return;
      }

      setIsPremium(result.isPremium);
    } catch (err) {
      helper.handleError('Unable to load account settings.');
    } finally {
      setLoading(false);
    }
  };

  const togglePremium = async () => {
    await helper.sendPost('/togglePremium', {}, (result) => {
      if (!result.error) {
        setIsPremium(result.isPremium);
      }
    });
  };

  useEffect(() => {
    loadPremiumStatus();
  }, []);

  return (
    <main className="dashboard manageAccountPage">
      <section className="pageHeaderCard">
        <p className="eyebrow">Manage Account</p>
        <h1>Premium Benefits</h1>
        <p>
          Premium unlocks high-yield savings at 4.00% APY and category budget
          sliders for more detailed monthly planning.
        </p>

        {loading ? (
          <p>Loading premium status...</p>
        ) : (
          <div className="accountCardActions">
            <p>
              Current plan:{' '}
              <strong>{isPremium ? 'Premium' : 'Standard'}</strong>
            </p>

            <button
              className="accountButton"
              type="button"
              onClick={togglePremium}
            >
              {isPremium ? 'Cancel Premium' : 'Upgrade to Premium'}
            </button>
          </div>
        )}
      </section>

      <ChangePasswordCard />
    </main>
  );
};

const AppRouter = () => {
  const { pathname } = window.location;

  if (pathname === '/budget') {
    return <BudgetPage />;
  }

  if (pathname === '/manage-account') {
    return <ManageAccountPage />;
  }

  return <DashboardPage />;
};

const init = () => {
  const root = createRoot(document.getElementById('app'));
  root.render(<AppRouter />);
};

window.onload = init;