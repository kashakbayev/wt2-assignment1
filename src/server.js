const http = require('http');
const { PORT } = require('./config');
const { route } = require('./router');
const { ensureDataFile } = require('./storage');
const { HttpError, sendError } = require('./utils');

function logRequest(req, res) {
  const startedAt = Date.now();
  res.on('finish', () => {
    const duration = Date.now() - startedAt;
    const time = new Date(startedAt).toISOString();
    console.log(`[${time}] ${req.method} ${req.url} ${res.statusCode} - ${duration}ms`);
  });
}

function handleError(err, res) {
  if (res.headersSent) {
    res.destroy();
    return;
  }

  if (err instanceof HttpError) {
    sendError(res, err.status, err.message, { details: err.details, headers: err.headers });
    return;
  }

  console.error(err);
  sendError(res, 500, 'Internal Server Error');
}

async function handleRequest(req, res) {
  logRequest(req, res);
  try {
    await route(req, res);
  } catch (err) {
    handleError(err, res);
  }
}

const server = http.createServer(handleRequest);

async function start() {
  await ensureDataFile();
  server.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
  });
}

start().catch((err) => {
  console.error('Failed to start the server:', err);
  process.exit(1);
});
