# Assignment 1: Events API in pure Node.js

A small REST-style JSON API built only with Node.js built-in modules (`http`, `fs/promises`, `path`, `url`, `crypto`). It uses no Express and no other framework. Data is stored in `data/events.json`.

| | |
|---|---|
| Full name | Aidos Kashakbayev |
| Group | SE-2531 |
| Last digit of student ID | 5 |
| Variant | 5: Events, `/api/events` |

## Resource

| Field | Type | Rules |
|---|---|---|
| `title` | string | **required**, not empty |
| `city` | string | **required**, not empty |
| `date` | string | **required**, a real date in `YYYY-MM-DD` format |
| `capacity` | integer | optional, greater than 0 |
| `id` | string | set by the server (`crypto.randomUUID()`) |
| `createdAt`, `updatedAt` | string | set by the server, ISO 8601 |

The API ignores values for `id`, `createdAt`, `updatedAt` and unknown fields sent by the client, and does not save them. Records can be filtered by `city` (case-insensitive exact match).

## Install and run

Requires Node.js 22 or newer.

```bash
npm install
```

```bash
npm start
```

```bash
npm run dev
```

`npm run dev` uses `node --watch` and restarts on file changes. The server listens on `process.env.PORT`, or on `3000` if `PORT` is not set.

## Endpoints

| Method | Path | Action | Success | Errors |
|---|---|---|---|---|
| GET | `/` | API info | 200 | — |
| GET | `/api/events` | List all events, optional `?city=<value>` | 200 | — |
| GET | `/api/events/:id` | Get one event | 200 | 404 |
| POST | `/api/events` | Create an event | 201 + `Location` | 400 |
| PUT | `/api/events/:id` | Replace an event (all required fields) | 200 | 400, 404 |
| PATCH | `/api/events/:id` | Update only the fields sent | 200 | 400, 404 |
| DELETE | `/api/events/:id` | Delete an event | 204 | 404 |

An unknown path returns `404`. A known path with an unsupported method returns `405` with an `Allow` header. An unexpected error returns `500` with a generic message.

### curl examples

Replace `<id>` with an id from `GET /api/events`.

```bash
curl -i http://localhost:3000/
```

```bash
curl -i "http://localhost:3000/api/events?city=astana"
```

```bash
curl -i http://localhost:3000/api/events/<id>
```

```bash
curl -i -X POST http://localhost:3000/api/events -H "Content-Type: application/json" -d '{"title":"Web Tech Conference","city":"Astana","date":"2027-05-15","capacity":250}'
```

```bash
curl -i -X PUT http://localhost:3000/api/events/<id> -H "Content-Type: application/json" -d '{"title":"Web Tech Conference 2027","city":"Almaty","date":"2027-05-16"}'
```

```bash
curl -i -X PATCH http://localhost:3000/api/events/<id> -H "Content-Type: application/json" -d '{"capacity":350}'
```

```bash
curl -i -X DELETE http://localhost:3000/api/events/<id>
```

## Response format

- One record: `{ "data": { ... } }`
- A list: `{ "count": 2, "data": [ ... ] }`
- An error: `{ "error": { "status": 400, "message": "Validation failed", "details": ["title is required"] } }`. `details` appears only for validation errors.

## Project structure

```
src/
  server.js    creates the server, request logger, top-level error handling
  router.js    matches method + path (including :id) to a handler, 404 / 405
  handlers.js  one function per endpoint
  storage.js   readAll() / writeAll() with fs/promises
  validate.js  validation rules for events
  utils.js     sendJson(), sendError(), parseBody(), HttpError
  config.js    port, resource name, student info
data/events.json                          sample data (6 events)
postman/assignment1.postman_collection.json
```

## Postman

Import `postman/assignment1.postman_collection.json` (Collection v2.1). The **Endpoints** folder has one request for each of the 7 endpoints plus a filter example. **Create event** saves the new id into the `eventId` collection variable, which later requests in the folder use. The **Error cases** folder covers invalid JSON, a validation error, a missing record (404) and an unsupported method (405). Every request has a test that checks its status code.

## AI usage statement

Claude Code (Anthropic) was used to generate the initial project configuration: project structure, router logic, validation logic, storage logic, README and Postman collection. I reviewed, tested and can explain all of the code.
