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

### ⚖️ DRY vs Pragmatism in Config Files

Having MongoDB credentials in both the root `.env` (for docker-compose) and `/backend/.env` (inside `MONGO_URI`) means the same credentials exist in two places — which isn't DRY.

The temptation is to solve this with a secrets manager like AWS Secrets Manager or HashiCorp Vault, where credentials are stored once and each service fetches what it needs at runtime. However, this is overkill for a project at this scale.

Config and secrets are an accepted exception to the DRY principle — each service needs to be self-contained and independent, especially in a Dockerized setup. Best practice isn't always the most complex solution, but the most appropriate one for the context. A secrets manager becomes worth it when you have multiple services, a team environment, or production systems that need centralized credential rotation.

> 🍿 *More coming as the auth features are built — JWT, bcrypt, OTP, HTTP-only cookies, and more.*

---