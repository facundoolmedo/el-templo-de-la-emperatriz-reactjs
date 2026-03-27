require('dotenv').config();

const express = require('express');
const path = require('path');
const fs = require('fs');
const cors = require('cors');
const { publicDir, distDir } = require('./config/paths');

const authRoutes = require('./routes/auth');
const postRoutes = require('./routes/posts');
const publicRoutes = require('./routes/public');
const contactRoutes = require('./routes/contact');

function createApp() {
  const app = express();

  app.use(cors({
    origin: process.env.SITE_URL || '*',
    credentials: true,
  }));
  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true, limit: '10mb' }));

  app.use('/uploads', express.static(path.join(publicDir, 'uploads')));
  app.use(express.static(publicDir));
  app.use(express.static(distDir));

  app.use('/api/auth', authRoutes);
  app.use('/api/posts', postRoutes);
  app.use('/api/public', publicRoutes);
  app.use('/api/contact', contactRoutes);

  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', time: new Date().toISOString() });
  });

  app.get('*', (req, res) => {
    const reactIndex = path.join(distDir, 'index.html');
    if (fs.existsSync(reactIndex)) return res.sendFile(reactIndex);
    return res.sendFile(path.join(publicDir, 'index.html'));
  });

  app.use((err, req, res, next) => {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(413).json({ error: 'Archivo demasiado grande. Maximo 50MB.' });
    }
    console.error('Error no manejado:', err);
    return res.status(500).json({ error: 'Error interno del servidor.' });
  });

  return app;
}

module.exports = { createApp };
