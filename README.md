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

---
