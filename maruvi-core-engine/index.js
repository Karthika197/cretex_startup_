require('dotenv').config();

const app = require('./src/app');

const DEFAULT_PORT = 5000;
const DEFAULT_FALLBACK_PORT = 5001;

const parsePort = (value, fallback) => {
  const parsed = Number.parseInt(String(value || '').trim(), 10);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : fallback;
};

const primaryPort = parsePort(process.env.PORT, DEFAULT_PORT);
const fallbackPort = parsePort(process.env.FALLBACK_PORT, DEFAULT_FALLBACK_PORT);

const startServer = (port, onError) => {
  const server = app.listen(port, () => {
    console.log(`Server running on port ${port}`);
  });

  server.once('error', onError);
};

startServer(primaryPort, (error) => {
  if (error && (error.code === 'EACCES' || error.code === 'EADDRINUSE') && primaryPort !== fallbackPort) {
    console.warn(`Port ${primaryPort} unavailable (${error.code}). Retrying on ${fallbackPort}...`);
    startServer(fallbackPort, (fallbackError) => {
      throw fallbackError;
    });
    return;
  }

  throw error;
});
