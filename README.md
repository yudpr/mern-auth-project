# 🔐 MERN Authentication

A full-stack authentication system built with the MERN stack — because every great app starts with knowing who's knocking at the door.

---

## 🚧 Project Status

> **Currently in development.** Features and documentation will be updated as the project progresses.

---

## 📌 Overview

Authentication is one of those things every app needs but can be tricky to get right. This project is my attempt to build it properly from scratch — covering account creation, login, email verification via OTP, welcome emails, and password reset. It's a learning project, but built with real-world patterns in mind using Node.js, MongoDB, and JWT.

---

## ✨ Features

- **Create Account** — Register a new user with name, email, and password
- **Login** — Authenticate with email and password, receive a JWT
- **Email Verification (OTP)** — Verify your email using a one-time password sent via Mailtrap
- **Welcome Email** — Automatically sent upon successful email verification
- **Reset Password** — Request a password reset link and securely update your password
- **JWT Authentication** — Stateless, token-based auth stored in HTTP-only cookies

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React.js |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Authentication | JSON Web Tokens (JWT) |
| Email Service | Mailtrap |
| Password Hashing | bcryptjs |

---

## 📁 Project Structure

> 🚧 *Will be updated once the project is scaffolded — stay tuned!*

---

## 🚀 Getting Started

> 🐳 *Installation guide coming soon — planning to use Docker, stay tuned!*

---

## 📚 What I Learned

### 🐛 .env Path Issue and Why Each Service Has Its Own .env

When you `cd` into `/backend` and run `npm run dev`, `dotenv.config()` looks for `.env` in the current working directory — which is `/backend`. Since `.env` was only at the root, `MONGO_URI` came back as `undefined` and the MongoDB connection failed.

The quick fix would be to specify the path explicitly:
```js
dotenv.config({ path: '../.env' })
```

But this breaks in Docker — `../` inside a container doesn't point to the host machine's root, it points to the container's parent directory which has nothing. It also creates a hidden dependency on the folder structure, which is fragile.

The better fix — and the right long term decision — is to give each service its own `.env`. It keeps each service self-contained, works consistently both locally and in Docker, and aligns with how services are isolated by design in a containerized setup.

### 🐛 ES Module Hoisting — dotenv Gotcha

Even with `dotenv.config()` at the top of `server.js`, modules that read `process.env` at the **module level** (outside a function) will still get `undefined` — because in ES modules, all `import` statements are hoisted and executed before any code runs, including `dotenv.config()`.

A concrete example — `mailtrap.config.js` fails but `generateTokenAndSetCookie.js` works:

```js
// ❌ mailtrap.config.js — runs at import time, before dotenv
export const mailtrapClient = new MailtrapClient({
  token: process.env.MAILTRAP_TOKEN // undefined!
})

// ✅ generateTokenAndSetCookie.js — runs when called, dotenv already loaded
const generateTokenAndSetCookie = (res, userId) => {
  const token = jwt.sign({ userId }, process.env.JWT_SECRET) // fine!
}
```

Fix: use `import "dotenv/config"` as the very first line instead — it loads dotenv as part of the import phase itself:

```js
import "dotenv/config" // must be first
import express from "express"
```

### ⚖️ DRY vs Pragmatism in Config Files

Having MongoDB credentials in both the root `.env` (for docker-compose) and `/backend/.env` (inside `MONGO_URI`) means the same credentials exist in two places — which isn't DRY.

The temptation is to solve this with a secrets manager like AWS Secrets Manager or HashiCorp Vault, where credentials are stored once and each service fetches what it needs at runtime. However, this is overkill for a project at this scale.

Config and secrets are an accepted exception to the DRY principle — each service needs to be self-contained and independent, especially in a Dockerized setup. Best practice isn't always the most complex solution, but the most appropriate one for the context. A secrets manager becomes worth it when you have multiple services, a team environment, or production systems that need centralized credential rotation.

### 🔒 Password Hashing with bcrypt

Passwords are hashed using bcrypt with 10 salt rounds — the industry standard. bcrypt is intentionally slow, making brute force attacks impractical. Too few rounds is easier to crack, too many slows down the server on every login.

### 🔐 Cryptographically Secure OTP

`Math.random()` is predictable and not suitable for security-sensitive operations. For OTP generation, Node's built-in `crypto` module is used instead:

```js
const verificationToken = crypto.randomInt(100000, 999999).toString()
```

No extra packages needed — `crypto` is built into Node.js.

### 🛡️ Sanitizing API Responses

Sensitive fields like `password` should never be returned in API responses. Using `undefined` instead of `null` ensures the field is completely omitted from the JSON output:

```js
user: {
  ...user.toObject(),
  password: undefined  // omitted entirely from response
}
```

`.toObject()` is used over `._doc` as it's the official Mongoose API for converting a document to a plain JS object.

### ⚠️ Custom Error Handling

`new Error()` only accepts a string — passing an object results in `[object Object]`. For errors that need custom properties like HTTP status codes, a custom error class is the clean solution:

```js
class AppError extends Error {
  constructor(message, code) {
    super(message)
    this.code = code
  }
}
```

This allows controllers to throw meaningful errors that the catch block can handle gracefully, distinguishing between expected errors (validation, conflicts) and unexpected ones (server crashes).

> 🍿 *More coming as the auth features are built — JWT, OTP verification, HTTP-only cookies, and more.*

---