# TickWise — Plan it. Tick it. Done.

A full-stack task manager monorepo with a TypeScript/Express API, MySQL persistence through Prisma, and a React/Vite frontend.

## Repository structure

```text
backend/    Express API, Prisma schema/migrations, auth, task and preference modules, unit tests
frontend/   React + TypeScript + Vite + Tailwind application
postman/    Postman Collection v2.1 for auth and task API requests
```

The backend API route and response reference is in [backend/API.md](backend/API.md). Import [postman/TickWise-Task-Manager.postman_collection.json](postman/TickWise-Task-Manager.postman_collection.json) into Postman to exercise the API.

## Prerequisites

- Node.js 20+ and npm
- MySQL 8+ (or a compatible MySQL server)

## Setup

### Backend

```sh
cd backend
npm install
cp .env.example .env
```

Edit `backend/.env` with a valid MySQL URL and a secure JWT secret before starting the server. Apply the checked-in migrations to a fresh or existing database, then generate the client:

```sh
npx prisma migrate deploy
npm run db:generate
```

To create and apply a new development migration after editing `prisma/schema.prisma`, run `npm run db:migrate -- --name descriptive_name`, then commit the generated migration folder. `npx prisma migrate deploy` applies all committed migrations and does not prompt to create new ones.

Start the API in development mode or build and start the production server:

```sh
npm run dev
# or
npm run build
npm start
```

The API listens on `http://localhost:3000` by default. `PORT` can change this. For the React app, use Vite's `npm run dev` command rather than VS Code's **Go Live** button; Go Live serves static files and does not run Vite's React/TypeScript build pipeline.

### Frontend

In another terminal:

```sh
cd frontend
npm install
cp .env.example .env
npm run dev
```

Vite serves the frontend at `http://localhost:5173` by default. The frontend connects to the API at `http://localhost:3000`. To use another API origin, set `VITE_API_BASE_URL` in `frontend/.env`. For a production frontend bundle, run `npm run build`; `npm run preview` serves the generated `dist/` output locally.

### Environment variables

Backend variables are documented in `backend/.env.example`:

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | MySQL connection string, for example `mysql://user:password@localhost:3306/tickwise_task_manager` |
| `JWT_SECRET` | Signing secret; use a unique random value of at least 32 characters and do not commit it |
| `JWT_EXPIRES_IN` | JWT lifetime in `jsonwebtoken` duration syntax (default `1h`, examples `15m` or `7d`) |
| `PORT` | API listen port (default `3000`) |
| `NODE_ENV` | `development`, `test`, or `production` |

Frontend variable is documented in `frontend/.env.example`:

| Variable | Purpose |
| --- | --- |
| `VITE_API_BASE_URL` | Backend API base URL used by the shared Axios client (default `http://localhost:3000`) |

Only public client configuration belongs in `VITE_*` variables. Never put secrets in frontend environment variables.

## Backend commands

Run commands from `backend/`:

| Command | Purpose |
| --- | --- |
| `npm run dev` | Run Express with `tsx watch` |
| `npm run build` | Generate Prisma Client and compile TypeScript into `dist/` |
| `npm start` | Start the compiled API from `dist/server.js` |
| `npm test` | Typecheck and run unit tests using Node's test runner through `tsx`; repository implementations are mocked and MySQL is not required |
| `npm run db:generate` | Generate Prisma Client from `prisma/schema.prisma` |
| `npm run db:migrate -- --name init` | Create/apply a development migration from the current schema |
| `npm run db:studio` | Open Prisma Studio |

The tests cover `TaskService` user scoping and CRUD behaviors, 404 ownership cases, `PreferencesService` read/update and missing-user behavior, and `AuthService` password hashing, generic duplicate-signup response, JWT generation, and invalid credentials.

## Architecture

The API uses a layered design for auth, tasks, and preferences:

```text
HTTP route -> Controller -> Service -> Repository interface -> Prisma repository -> MySQL
                         DTOs + Zod validation
```

- **Controllers** handle HTTP input/output and forward failures to the centralized Express `errorHandler`.
- **Services** implement auth and task business rules.
- **Repositories** abstract persistence; Prisma repository classes implement the contracts.
- **DTOs and Zod validators** define and validate request payloads.
- **Centralized error handling** returns consistent JSON errors, maps validation and known Prisma errors, and avoids exposing stack traces to clients.
- **Migrations** version database changes. The current additive migration adds a default `MEDIUM` task priority and per-user `LIGHT`/`EN` preferences, preserving existing records.

## Security decisions

- Passwords are hashed with `bcrypt` cost 12; plaintext passwords are never stored.
- JWT signing configuration comes from `JWT_SECRET` and `JWT_EXPIRES_IN`. Task routes require a valid `Authorization: Bearer <token>` header.
- Task repository queries scope reads, updates, and deletes to the authenticated `userId`. Missing tasks and tasks owned by another user both return `404`, avoiding resource-existence disclosure.
- Task priority (`LOW`, `MEDIUM`, `HIGH`) and each user's theme (`LIGHT`/`DARK`) and language (`EN`/`AR`) are persisted in MySQL. After schema changes, create/apply a Prisma migration before running the updated API.
- Signup returns the same generic response for an existing email and a newly accepted registration to reduce account enumeration.
- Never commit `.env` files or production credentials. Replace example secrets before running outside local development.

## API quick reference

| Method | Path | Auth | Purpose |
| --- | --- | --- | --- |
| `POST` | `/auth/signup` | No | Register with `email`, `fullName`, `password` |
| `POST` | `/auth/signin` | No | Sign in and receive a bearer JWT |
| `GET` | `/tasks` | Yes | List current user's tasks |
| `POST` | `/tasks` | Yes | Create a task (`title`, optional `description`, optional `priority`: `LOW`/`MEDIUM`/`HIGH`, default `MEDIUM`) |
| `GET` | `/tasks/:taskId` | Yes | Read an owned task |
| `PATCH` | `/tasks/:taskId` | Yes | Update `title`, `description`, `isCompleted`, and/or `priority` |
| `PATCH` | `/tasks/:taskId/completion` | Yes | Toggle completion state |
| `DELETE` | `/tasks/:taskId` | Yes | Delete an owned task (returns `204`) |
| `GET` | `/users/me/preferences` | Yes | Read current user's saved theme and language |
| `PATCH` | `/users/me/preferences` | Yes | Save current user's theme and/or language |

The dashboard supports task-name search (searches titles), priority filtering, and sorting by priority, creation date, or last-edited date. Priorities are `HIGH`, `MEDIUM`, and `LOW`; new tasks default to `MEDIUM`. Each user’s theme (`LIGHT`/`DARK`) and language (`EN`/`AR`) are saved through the preferences API and restored after sign-in. Arabic switches the dashboard to right-to-left layout.

The Express app currently allows the Vite development origin `http://localhost:5173` through CORS. Set an appropriate explicit origin policy for your deployed frontend before production deployment.

See [backend/API.md](backend/API.md) for request/response details. The Postman collection includes missing-token (`401`), non-existent-task (`404`), and foreign-task ownership (`404`) cases. For the foreign-task test, set `foreignTaskId` to an existing task owned by a different account.
