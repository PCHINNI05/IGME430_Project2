const controllers = require('./controllers');
const mid = require('./middleware');

const router = (app) => {
  app.get('/login', mid.requiresSecure, mid.requiresLogout, controllers.Account.loginPage);
  app.post('/login', mid.requiresSecure, mid.requiresLogout, controllers.Account.login);

  app.post('/signup', mid.requiresSecure, mid.requiresLogout, controllers.Account.signup);

  app.get('/logout', mid.requiresLogin, controllers.Account.logout);

  app.post('/changePassword', mid.requiresLogin, controllers.Account.changePassword);

  app.get('/app', mid.requiresLogin, controllers.Bank.appPage);
  app.get('/budget', mid.requiresLogin, controllers.Bank.budgetPage);
  app.get('/manage-account', mid.requiresLogin, controllers.Bank.manageAccountPage);

  app.get('/getAccounts', mid.requiresLogin, controllers.Bank.getAccounts);
  app.post('/createAccount', mid.requiresLogin, controllers.Bank.createAccount);
  app.post('/togglePremium', mid.requiresLogin, controllers.Bank.togglePremium);
  app.post('/depositCash', mid.requiresLogin, controllers.Bank.depositCash);
  app.post('/transferFunds', mid.requiresLogin, controllers.Bank.transferFunds);

  app.get('/getBudgetData', mid.requiresLogin, controllers.Bank.getBudgetData);
  app.post('/setMonthlyBudget', mid.requiresLogin, controllers.Bank.setMonthlyBudget);
  app.post('/setCategoryAllocations', mid.requiresLogin, controllers.Bank.setCategoryAllocations);
  app.post('/addExpense', mid.requiresLogin, controllers.Bank.addExpense);

  app.get('/', mid.requiresSecure, mid.requiresLogout, controllers.Account.loginPage);

  app.all('{*splat}', mid.requiresSecure, controllers.Account.notFound);
};

module.exports = router;