const crypto = require('crypto');
const { RESOURCE, RESOURCE_PATH, FILTER_FIELD, STUDENT } = require('./config');
const { readAll, writeAll } = require('./storage');
const { validateEvent, pickEventFields } = require('./validate');
const { HttpError, sendJson, sendNoContent, parseBody } = require('./utils');

function findEventIndex(events, id) {
  const index = events.findIndex((event) => event.id === id);
  if (index === -1) {
    throw new HttpError(404, `Event with id "${id}" not found`);
  }
  return index;
}

function assertValid(errors) {
  if (errors.length > 0) {
    throw new HttpError(400, 'Validation failed', { details: errors });
  }
}

function buildEvent(id, fields, createdAt, updatedAt) {
  return { id, ...fields, createdAt, updatedAt };
}

async function getInfo({ res }) {
  sendJson(res, 200, {
    data: {
      fullName: STUDENT.fullName,
      group: STUDENT.group,
      idLastDigit: STUDENT.idLastDigit,
      variant: STUDENT.variant,
      resource: RESOURCE,
      endpoints: [
        'GET /',
        `GET ${RESOURCE_PATH}`,
        `GET ${RESOURCE_PATH}?${FILTER_FIELD}=<value>`,
        `GET ${RESOURCE_PATH}/:id`,
        `POST ${RESOURCE_PATH}`,
        `PUT ${RESOURCE_PATH}/:id`,
        `PATCH ${RESOURCE_PATH}/:id`,
        `DELETE ${RESOURCE_PATH}/:id`,
      ],
    },
  });
}

async function listEvents({ res, query }) {
  let events = await readAll();

  if (query.has(FILTER_FIELD)) {
    const wanted = query.get(FILTER_FIELD).toLowerCase();
    events = events.filter(
      (event) => typeof event[FILTER_FIELD] === 'string' && event[FILTER_FIELD].toLowerCase() === wanted,
    );
  }

  sendJson(res, 200, { count: events.length, data: events });
}

async function getEvent({ res, params }) {
  const events = await readAll();
  const index = findEventIndex(events, params.id);
  sendJson(res, 200, { data: events[index] });
}

async function createEvent({ req, res }) {
  const body = await parseBody(req);
  assertValid(validateEvent(body));

  const now = new Date().toISOString();
  const event = buildEvent(crypto.randomUUID(), pickEventFields(body), now, now);

  const events = await readAll();
  events.push(event);
  await writeAll(events);

  sendJson(res, 201, { data: event }, { Location: `${RESOURCE_PATH}/${event.id}` });
}

async function replaceEvent({ req, res, params }) {
  const events = await readAll();
  const index = findEventIndex(events, params.id);

  const body = await parseBody(req);
  assertValid(validateEvent(body));

  const existing = events[index];
  const updated = buildEvent(existing.id, pickEventFields(body), existing.createdAt, new Date().toISOString());

  events[index] = updated;
  await writeAll(events);

  sendJson(res, 200, { data: updated });
}

async function updateEvent({ req, res, params }) {
  const events = await readAll();
  const index = findEventIndex(events, params.id);

  const body = await parseBody(req);
  assertValid(validateEvent(body, true));

  const existing = events[index];
  const fields = { ...pickEventFields(existing), ...pickEventFields(body) };
  const updated = buildEvent(existing.id, fields, existing.createdAt, new Date().toISOString());

  events[index] = updated;
  await writeAll(events);

  sendJson(res, 200, { data: updated });
}

async function deleteEvent({ res, params }) {
  const events = await readAll();
  const index = findEventIndex(events, params.id);

  events.splice(index, 1);
  await writeAll(events);

  sendNoContent(res);
}

module.exports = {
  getInfo,
  listEvents,
  getEvent,
  createEvent,
  replaceEvent,
  updateEvent,
  deleteEvent,
};
