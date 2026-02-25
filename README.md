# 🔐 Auth Project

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

```bash
├── backend/
├── frontend/
│   └── src/
└── README.md
```

---

## 🚀 Getting Started

> 🐳 *Installation guide coming soon — planning to use Docker, stay tuned!*

---

## 📚 What I Learned

### 🗂️ Project Structure & Architecture

Instead of following the tutorial's approach of using the root `package.json` as the backend's, I restructured the project so that both `/frontend` and `/backend` each have their own `package.json`. This gives a cleaner separation and makes the project easier to containerize with Docker later — since each `Dockerfile` can independently install only what it needs.

This also taught me the difference between a few architectures I used to mix up:

- **Monolithic** — frontend and backend live in the same app, server renders everything (e.g. Express with EJS templates)
- **3-tier / full-stack** — frontend and backend are separate, communicating via a REST API. This is what this project uses.
- **Microservices** — backend is split into multiple small independent services. Overkill for a project at this scale.
- **Monorepo** — not an architecture, but a way to organize code. Multiple apps (frontend + backend) living in one repository, which is what this project does.

### 🐳 Local Development with Docker

Instead of using MongoDB Atlas like the tutorial, I chose to run MongoDB locally using Docker. This was a deliberate decision to get comfortable with Docker early on.

The key thing I learned here is the difference between `Dockerfile` and `docker-compose.yml`:

- **Dockerfile** — used to build a custom image for your own app
- **docker-compose.yml** — used to orchestrate containers, including third-party ones like MongoDB that already have official images on Docker Hub

Since MongoDB already has an official image, there's no need for a custom `Dockerfile` for it — just reference it in `docker-compose.yml` and spin it up with `docker compose up -d`. The data is persisted using a Docker volume so it doesn't get wiped when the container stops.

### 🔐 Managing Secrets with .env

By default, MongoDB runs without authentication — meaning anyone with access to the port can read and write freely. Even in local development, the best practice is to always enable authentication to build good habits.

The key insight here is that secrets should **never be hardcoded** in any file that gets committed to GitHub — whether that's `docker-compose.yml` or your backend code. Everything sensitive lives in `.env` which is gitignored.

For `docker-compose.yml`, reference variables using the `${}` syntax:

```yaml
environment:
  MONGO_INITDB_ROOT_USERNAME: ${MONGO_ROOT_USERNAME}
  MONGO_INITDB_ROOT_PASSWORD: ${MONGO_ROOT_PASSWORD}
```

For the backend, store the entire connection string as one variable:

```
MONGO_URI=mongodb://admin:secret@localhost:27017/mern-auth?authSource=admin
```

Then reference it in code as `process.env.MONGO_URI`. `docker-compose` automatically picks up variables from `.env` in the same directory, so no extra setup needed.

---

