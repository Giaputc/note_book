const app = require('./src/app');
const config = require('./src/configs');

const PORT = config.app.port;

const server = app.listen(PORT, () => {
  console.log(`[${config.app.name}] started on port ${PORT} (${config.app.env})`);
});

process.on('SIGINT', () => {
  server.close(() => {
    console.log('Server closed');
    process.exit(0);
  });
});
