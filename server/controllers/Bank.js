const appPage = (req, res) => res.render('app', {
  username: req.session.account.username,
});

module.exports = {
  appPage,
};