# Backend API reference

Base URL: `http://localhost:5173`

All request and response bodies use JSON. Errors have the shape `{ "error": { "code": "...", "message": "...", "details": [] } }`; `details` is included when applicable. Authentication failures return `401`, validation failures return `400`, and task reads or writes for missing or non-owned tasks return `404`.

## Authentication

| Method | Path | Body | Success |
| --- | --- | --- | --- |
| `POST` | `/auth/signup` | `{ "email": "...", "fullName": "...", "password": "..." }` | `202` with a generic `{ "message": "..." }` response. Passwords require 8+ characters, a letter, a number, and a special character. |
| `POST` | `/auth/signin` | `{ "email": "...", "password": "..." }` | `200` with `{ "accessToken": "...", "tokenType": "Bearer", "expiresIn": "..." }` |

Signup intentionally returns the same response for new and existing email addresses to reduce account enumeration. Use the access token as `Authorization: Bearer <accessToken>` for task routes.

## Tasks (bearer token required)

| Method | Path | Body | Success |
| --- | --- | --- | --- |
| `GET` | `/tasks` | — | `200` with `{ "data": Task[] }`, scoped to the authenticated user |
| `POST` | `/tasks` | `{ "title": "...", "description"?: "...", "priority"?: "LOW"/"MEDIUM"/"HIGH" }` | `201` with `{ "data": Task }` |
| `GET` | `/tasks/:taskId` | — | `200` with `{ "data": Task }` |
| `PATCH` | `/tasks/:taskId` | At least one of `title`, `description` (string or `null`), `isCompleted`, `priority` | `200` with `{ "data": Task }` |
| `PATCH` | `/tasks/:taskId/completion` | — | `200` with `{ "data": Task }`, completion state toggled |
| `DELETE` | `/tasks/:taskId` | — | `204` with no body |

Task records contain `id`, `userId`, `title`, `description`, `isCompleted`, `priority`, `createdAt`, and `updatedAt`. A task belonging to another user is indistinguishable from a missing task and returns `404`.

`priority` is included in task records and accepts `LOW`, `MEDIUM`, or `HIGH`. It is optional on create (defaults to `MEDIUM`) and can be changed through `PATCH /tasks/:taskId`.

## User preferences (bearer token required)

| Method | Path | Body | Success |
| --- | --- | --- | --- |
| `GET` | `/users/me/preferences` | — | `200` with `{ "data": { "theme": "LIGHT", "language": "EN" } }` |
| `PATCH` | `/users/me/preferences` | One or both of `theme` (`LIGHT`/`DARK`) and `language` (`EN`/`AR`) | `200` with the persisted `{ "data": { "theme": "...", "language": "..." } }` |

Preferences are stored on the authenticated user's database row. Apply the schema changes with a Prisma migration before using the updated endpoints or priority field against an existing database.

## Local development and tests

Copy `.env.example` to `.env`, configure MySQL and JWT values, then run `npm run db:migrate -- --name init` for a new database or `npx prisma migrate deploy` to apply committed migrations to an existing database, followed by `npm run db:generate` and `npm run dev`. `npm test` typechecks and runs the service unit tests with mocked repositories; it does not connect to MySQL. `npm run build` generates Prisma Client and compiles the production application.