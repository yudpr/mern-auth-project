# MERN Authentication

A full-stack authentication system built with the MERN stack — registration, login, email verification via OTP, password reset, and JWT auth in HTTP-only cookies.

**Live app:** [mern-auth-project-seven.vercel.app](https://mern-auth-project-seven.vercel.app) — the full flow is wired: sign up, verify (the demo code is prefilled), log in, log out, and password reset pages.

This is a learning project built with production patterns in mind, not a finished product. The status below reflects exactly what runs today.

| Sign up | Verify email |
| --- | --- |
| ![Sign up page](docs/screenshots/signup.png) | ![Email verification page](docs/screenshots/verify-email.png) |

## Status

- **Frontend:** deployed and wired to the API — signup, verification, login, logout, and forgot/reset password pages, with loading and error states.
- **Backend:** deployed as a Vercel serverless function connected to MongoDB Atlas. Auth endpoints, JWT middleware, bcrypt hashing, OTP verification, and optional Mailtrap email.
- **Demo mode:** `DEMO_MODE=true` returns the verification code with the signup response and the verify page prefills it, so the deployed demo works without a mail provider. **Do not enable this on a real deployment.**
- **Not yet done:** automated tests, real email delivery in the demo, rate limiting.

## Features

### UI (implemented)

- Sign-up, login, 6-digit email verification, forgot-password, and reset-password screens
- Password strength meter and inline validation
- Disabled submit state until required fields are valid
- Session-aware home page (shows the signed-in user, supports logout)
- Loading and error states on every request
- Gradient background with animated floating shapes (framer-motion)

### API (implemented)

- `POST /api/auth/signup` — register a user, hash the password, generate an OTP, and send a verification email
- `POST /api/auth/verify-email` — verify the OTP, mark the account verified, send a welcome email
- `POST /api/auth/login` — authenticate and issue a JWT in an HTTP-only cookie
- `POST /api/auth/logout` — clear the auth cookie
- `POST /api/auth/forgot-password` — generate a reset token and email a reset link
- `POST /api/auth/reset-password/:token` — validate the token and set a new password
- `GET /api/auth/check-auth` — return the current user for a valid cookie

## Tech stack

| Layer | Technology |
| --- | --- |
| Frontend | React 19, TypeScript, Vite 7, Tailwind CSS 4, React Router 7, framer-motion, lucide-react |
| Backend | Node.js, Express 5 |
| Database | MongoDB, Mongoose |
| Auth | JSON Web Tokens (HTTP-only cookies) |
| Email | Mailtrap |
| Passwords | bcryptjs |

## Project structure

```
.
├── backend/
│   ├── controllers/       # auth.controller.js — signup, login, verify, reset
│   ├── db/                # Mongoose connection
│   ├── mailtrap/          # client, config, email templates
│   ├── middleware/        # JWT verification
│   ├── models/            # User schema
│   ├── routes/            # /api/auth routes
│   └── server.js
├── frontend/
│   └── src/
│       ├── components/    # Button, Input, FloatingShape, PasswordStrengthMeter
│       └── pages/         # SignUp, Login, EmailVerification
└── docker-compose.yaml    # MongoDB service
```

## Getting started

### Prerequisites

- Node.js 18+
- MongoDB — either the bundled Docker Compose service or a connection string from MongoDB Atlas
- A [Mailtrap](https://mailtrap.io) account for the verification and reset emails

### Frontend

```bash
cd frontend
npm install
npm run dev          # http://localhost:5173
```

The screens render without a backend; form submissions are inert until the API integration is added.

### Database

Docker Compose starts MongoDB on `localhost:27017`:

```bash
# Root .env — used by docker-compose
cp .env.example .env
# set MONGO_ROOT_USERNAME and MONGO_ROOT_PASSWORD

docker compose up -d
```

The backend's `MONGO_URI` must include the same credentials, e.g.
`mongodb://<user>:<password>@localhost:27017/mern-auth?authSource=admin`.

If you use Atlas instead, put its connection string in `backend/.env` and skip Compose.

### Backend

```bash
cd backend
npm install
cp .env.example .env
npm run dev          # http://localhost:5000
```

| Variable | Description |
| --- | --- |
| `MONGO_URI` | MongoDB connection string |
| `PORT` | API port (defaults to 5000) |
| `JWT_SECRET` | Secret used to sign JWTs |
| `NODE_ENV` | `development` or `production` |
| `MAILTRAP_TOKEN` | Mailtrap API token |
| `MAILTRAP_INBOX_ID` | Mailtrap inbox ID |
| `CLIENT_URL` | Frontend origin, used in email links (e.g. `http://localhost:5173`) |

The API requires MongoDB and Mailtrap credentials to fully exercise the signup and reset flows.

## Deployment

- **Frontend:** Vercel project `mern-auth-project`, root `frontend`. `frontend/vercel.json` proxies `/api/*` to the API deployment so the auth cookie stays same-origin.
- **API:** Vercel project `mern-auth-api`, root `backend`. `backend/api/index.js` is the serverless handler and `backend/vercel.json` rewrites API paths to it.
- **Database:** MongoDB Atlas free tier.
- **Environment variables (Production):** `MONGO_URI`, `JWT_SECRET`, `CLIENT_URL`, and `DEMO_MODE` (`true` only for the public demo).

Both projects are connected to this repository, so pushing to `main` redeploys them.

## Roadmap

- Add backend and frontend tests
- Replace demo mode with real email delivery (Mailtrap token + inbox ID) and turn `DEMO_MODE` off
- Rate-limit the auth endpoints
- Require a verified email before issuing a session, if the product needs it

## What I learned

### .env path and why each service has its own .env

When you `cd` into `/backend` and run `npm run dev`, `dotenv.config()` looks for `.env` in the current working directory — which is `/backend`. With `.env` only at the root, `MONGO_URI` came back `undefined` and the MongoDB connection failed.

The quick fix would be `dotenv.config({ path: '../.env' })`, but that breaks in Docker: inside a container `../` points at the container parent, not the host root, and it creates a hidden dependency on folder structure.

The better fix is one `.env` per service. Each service stays self-contained, works the same locally and in Docker, and matches how services are isolated by design.

### ES module hoisting — dotenv gotcha

Even with `dotenv.config()` at the top of `server.js`, modules that read `process.env` at module level still get `undefined`, because ES module imports are hoisted and executed before any other code — including `dotenv.config()`.

```js
// ❌ runs at import time, before dotenv
export const mailtrapClient = new MailtrapClient({
  token: process.env.MAILTRAP_TOKEN // undefined
})

// ✅ runs when called, after dotenv has loaded
const generateTokenAndSetCookie = (res, userId) => {
  const token = jwt.sign({ userId }, process.env.JWT_SECRET)
}
```

The fix is `import "dotenv/config"` as the very first line, which loads dotenv during the import phase.

### DRY vs pragmatism in config files

MongoDB credentials live in both the root `.env` (for Compose) and `backend/.env` (inside `MONGO_URI`), which isn't DRY. A secrets manager would solve it, but it's overkill at this scale. Config and secrets are an accepted exception — each service needs to be self-contained. A secrets manager becomes worth it with multiple services, a team, or centralized rotation.

### Password hashing with bcrypt

Passwords are hashed with bcrypt at 10 salt rounds. bcrypt is intentionally slow to make brute force impractical; too few rounds weakens it, too many slows every login.

### Cryptographically secure OTP

`Math.random()` is predictable and unsuitable for security-sensitive values, so OTPs use Node's built-in crypto:

```js
const verificationToken = crypto.randomInt(100000, 999999).toString()
```

### Sanitizing API responses

Sensitive fields like `password` must never be returned. Assigning `undefined` omits the key entirely from the JSON response:

```js
user: {
  ...user.toObject(),
  password: undefined
}
```

`.toObject()` is used over `._doc` because it's the official Mongoose API for converting a document to a plain object.

### Custom error handling

`new Error()` only accepts a string, so custom status codes need a class:

```js
class AppError extends Error {
  constructor(message, code) {
    super(message)
    this.code = code
  }
}
```

This lets controllers throw meaningful errors that the catch block can map to the right response, distinguishing expected failures (validation, conflicts) from server errors.
