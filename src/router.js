const { RESOURCE_PATH } = require('./config');
const handlers = require('./handlers');
const { HttpError } = require('./utils');

const routes = [
  {
    path: '/',
    methods: { GET: handlers.getInfo },
  },
  {
    path: RESOURCE_PATH,
    methods: { GET: handlers.listEvents, POST: handlers.createEvent },
  },
  {
    path: `${RESOURCE_PATH}/:id`,
    methods: {
      GET: handlers.getEvent,
      PUT: handlers.replaceEvent,
      PATCH: handlers.updateEvent,
      DELETE: handlers.deleteEvent,
    },
  },
];

function splitPath(pathname) {
  return pathname.split('/').filter((segment) => segment !== '');
}

function matchPath(pattern, pathname) {
  const patternParts = splitPath(pattern);
  const pathParts = splitPath(pathname);

  if (patternParts.length !== pathParts.length) {
    return null;
  }

  const params = {};
  for (let i = 0; i < patternParts.length; i++) {
    const expected = patternParts[i];
    const actual = pathParts[i];

    if (expected.startsWith(':')) {
      try {
        params[expected.slice(1)] = decodeURIComponent(actual);
      } catch {
        return null;
      }
    } else if (expected !== actual) {
      return null;
    }
  }
  return params;
}

async function route(req, res) {
  const url = new URL(req.url, 'http://localhost');

  for (const { path, methods } of routes) {
    const params = matchPath(path, url.pathname);
    if (!params) {
      continue;
    }

    const handler = methods[req.method];
    if (!handler) {
      throw new HttpError(405, `Method ${req.method} is not allowed for ${url.pathname}`, {
        headers: { Allow: Object.keys(methods).join(', ') },
      });
    }

    await handler({ req, res, params, query: url.searchParams });
    return;
  }

  throw new HttpError(404, `Route ${url.pathname} not found`);
}

module.exports = { route };
