const { createApp } = require('../app');
const { initDBWrapper } = require('../db/database');

const app = createApp();
let dbReady = false;

module.exports = async (req, res) => {
  if (!dbReady) {
    await initDBWrapper();
    dbReady = true;
  }
  return app(req, res);
};
