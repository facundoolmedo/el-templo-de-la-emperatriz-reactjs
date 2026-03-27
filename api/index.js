const { createApp } = require('../app');
const { initDBWrapper } = require('../db/database');

const app = createApp();
let dbReady = false;

function routeNeedsDb(url) {
  return url.startsWith('/api/posts') || url.startsWith('/api/auth');
}

module.exports = async (req, res) => {
  const requestUrl = req.url || '';
  if (!dbReady && routeNeedsDb(requestUrl)) {
    await initDBWrapper();
    dbReady = true;
  }
  return app(req, res);
};
