const path = require('path');

const isServerless = !!process.env.VERCEL || process.env.RUNTIME_ENV === 'serverless';

const projectRoot = path.join(__dirname, '..');
const publicDir = path.join(projectRoot, 'public');
const distDir = path.join(projectRoot, 'dist');

const dataRoot = isServerless ? '/tmp' : path.join(projectRoot, 'data');
const uploadsDir = isServerless ? path.join('/tmp', 'uploads') : path.join(publicDir, 'uploads');
const dbPath = process.env.DB_PATH || path.join(dataRoot, 'templo.db');

module.exports = {
  isServerless,
  projectRoot,
  publicDir,
  distDir,
  uploadsDir,
  dbPath,
};
