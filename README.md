# Task Board

A tiny full-stack starter used to bootstrap this repository's development
environment. It is intentionally dependency-light so it runs end-to-end with no
database or external credentials.

- **Backend:** [Express](https://expressjs.com/) REST API (`/api/tasks`) with an
  in-memory store (`src/store.ts`).
- **Frontend:** static, framework-free UI in `public/` served by the same
  Express process.
- **Language/tooling:** TypeScript, ESLint, and Node's built-in test runner.

## Requirements

- Node.js >= 20 (developed against Node 22)
- npm

## Getting started

```bash
npm install        # install dependencies
npm run dev        # start the dev server with hot reload (tsx watch)
```

Then open http://localhost:3000 and add a task.

## Common commands

| Command             | Description                                        |
| ------------------- | -------------------------------------------------- |
| `npm run dev`       | Start the dev server with reload on `http://localhost:3000` |
| `npm run build`     | Type-check and compile TypeScript to `dist/`       |
| `npm start`         | Run the compiled server from `dist/`               |
| `npm run typecheck` | Type-check without emitting                        |
| `npm run lint`      | Run ESLint                                          |
| `npm test`          | Run unit + HTTP tests via the Node test runner     |

## API

| Method | Path             | Body                         | Description        |
| ------ | ---------------- | ---------------------------- | ------------------ |
| GET    | `/api/health`    | –                            | Liveness check     |
| GET    | `/api/tasks`     | –                            | List tasks         |
| POST   | `/api/tasks`     | `{ "title": string }`        | Create a task      |
| PATCH  | `/api/tasks/:id` | `{ "title"?, "done"? }`      | Update a task      |
| DELETE | `/api/tasks/:id` | –                            | Delete a task      |

The server binds to `0.0.0.0` and honors the `PORT` and `HOST` environment
variables (defaults: `0.0.0.0:3000`).

## Cloud Agent environment

`.cursor/environment.json` configures the Cursor Cloud Agent environment:
`npm ci` installs dependencies, and a `dev-server` terminal runs `npm run dev`.
