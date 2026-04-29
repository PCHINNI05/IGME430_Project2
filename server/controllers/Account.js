const models = require('../models');

const { Account } = models;

const loginPage = (req, res) => res.render('login');

const logout = (req, res) => {
  req.session.destroy();
  return res.redirect('/');
};

const login = (req, res) => {
  const username = `${req.body.username}`;
  const pass = `${req.body.pass}`;

  if (!username || !pass) {
    return res.status(400).json({ error: 'All fields are required!' });
  }

  return Account.authenticate(username, pass, (err, account) => {
    if (err || !account) {
      return res.status(401).json({ error: 'Wrong username or password!' });
    }

    req.session.account = Account.toAPI(account);

    return res.json({ redirect: '/app' });
  });
};

const signup = async (req, res) => {
  const username = `${req.body.username}`;
  const pass = `${req.body.pass}`;
  const pass2 = `${req.body.pass2}`;

  if (!username || !pass || !pass2) {
    return res.status(400).json({ error: 'All fields are required!' });
  }

  if (pass !== pass2) {
    return res.status(400).json({ error: 'Passwords do not match!' });
  }

  try {
    const hash = await Account.generateHash(pass);

    const newAccount = new Account({
      username,
      password: hash,
    });

    await newAccount.save();

    req.session.account = Account.toAPI(newAccount);

    return res.json({ redirect: '/app' });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(400).json({ error: 'Username already in use!' });
    }

    return res.status(500).json({ error: 'An error occurred!' });
  }
};

const changePassword = async (req, res) => {
  const currentPass = `${req.body.currentPass}`;
  const newPass = `${req.body.newPass}`;
  const newPass2 = `${req.body.newPass2}`;

  if (!currentPass || !newPass || !newPass2) {
    return res.status(400).json({
      error: 'All password fields are required!',
    });
  }

  if (newPass !== newPass2) {
    return res.status(400).json({
      error: 'New passwords do not match!',
    });
  }

  if (currentPass === newPass) {
    return res.status(400).json({
      error: 'New password must be different from your current password.',
    });
  }

  try {
    const account = await Account.findById(req.session.account._id).exec();

    if (!account) {
      return res.status(404).json({
        error: 'Account not found.',
      });
    }

    return Account.authenticate(account.username, currentPass, async (err, authAccount) => {
      if (err || !authAccount) {
        return res.status(401).json({
          error: 'Current password is incorrect.',
        });
      }

      try {
        const hash = await Account.generateHash(newPass);

        account.password = hash;
        await account.save();

        return res.json({
          message: 'Password updated successfully.',
        });
      } catch {
        return res.status(500).json({
          error: 'An error occurred while changing your password.',
        });
      }
    });
  } catch {
    return res.status(500).json({
      error: 'An error occurred while changing your password.',
    });
  }
};

const notFound = (req, res) => res.status(404).render('notFound');

module.exports = {
  loginPage,
  login,
  signup,
  logout,
  changePassword,
  notFound,
};