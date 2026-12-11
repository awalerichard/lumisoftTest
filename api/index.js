const { app } = require('../src/server/index');

module.exports = async function handler(req, res) {
  return app(req, res);
};
