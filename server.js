require('dotenv').config();
const { createApp } = require('./app');
const PORT = process.env.PORT || 3000;
const app = createApp();

// ─── INICIAR ─────────────────────────────────────────────────────────
const { initDBWrapper } = require('./db/database');

// Inicializar BD (si no fue hecho por init.js)
async function startServer() {
  try {
    await initDBWrapper();
    
    app.listen(PORT, () => {
      console.log(`
  ✦ ─────────────────────────────────────────── ✦
      TEMPLO DE LA EMPERATRIZ · Backend
      Corriendo en http://localhost:${PORT}
  ✦ ─────────────────────────────────────────── ✦
  `);
    });
  } catch (err) {
    console.error('✗ Error inicializando aplicación:', err);
    process.exit(1);
  }
}

startServer();
