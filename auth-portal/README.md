# University Portal: Authentication and Authorization

Node.js, Express and MongoDB, using server-side sessions and bcrypt password hashing.

## Requirements
- Node.js 18 or newer
- MongoDB running locally, or a MongoDB Atlas connection string

## Run
1. `npm install`
2. Copy `.env.example` to `.env` and change `SESSION_SECRET` and `ADMIN_PASSWORD`.
3. `npm run create-admin`
4. `npm start`, then open http://localhost:3000

## Test
With the server running, open a second terminal and run `npm test`.
The results are printed and saved to `TEST_RESULTS.md`.

## Structure
| Path | Purpose |
|---|---|
| `server.js` | Application entry point |
| `config/` | Database and session configuration |
| `models/User.js` | User model |
| `controllers/` | Registration, login, logout, profile, user list |
| `middleware/auth.js` | `requireAuth` and `requireRole` |
| `routes/` | API and page routes |
| `views/` | HTML pages |
| `public/` | Browser JavaScript and CSS |
| `scripts/createAdmin.js` | Creates the administrator |
| `tests/runTests.js` | Test cases |

## Routes
| Method | Path | Access |
|---|---|---|
| POST | `/api/auth/register` | Public |
| POST | `/api/auth/login` | Public |
| POST | `/api/auth/logout` | Anyone (ends the current session) |
| GET | `/api/me` | Logged in |
| GET | `/api/admin/users` | Administrator |
| GET | `/register`, `/login` | Public |
| GET | `/dashboard` | Logged in |
| GET | `/admin` | Administrator |
