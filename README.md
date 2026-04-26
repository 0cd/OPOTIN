<div align="center">

# <img src="client/public/favicon.ico" height="32"/> OPOTIN — Student's Guide Chatbot

<p align="center">
  A lightweight monorepo powering a student-facing chat assistant (client), a Node.js Direct Line proxy (server), and an admin dashboard for feedback/analytics.
</p>

<br/>

![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![TailwindCSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)

<br/>

</div>

---

## ✨ Highlights

- Client: responsive chat UI with persistent session storage and Markdown support
- Server: secure Direct Line proxy so secrets never reach the browser
- Admin: Vite React dashboard for monitoring feedback, rating distributions and conversations

---

## 📁 Project Structure

```

opotin/
├── client/ # React + Vite frontend (chat UI)
├── server/ # Node.js Express proxy (Direct Line bridge)
├── admin/ # Admin dashboard (feedback & analytics)
└── package.json # Root scripts (concurrently, install-all)

```

Each subproject has its own `README.md` with more details. See `client/README.md`, `server/README.md`, and `admin/README.md`.

---

## 🚀 Quick Start

### 0. Prerequisites

Node version 20 (e.g., 20.19.0 works)

### 1. Install dependencies

From the repository root:

```bash
npm install
npm run install-all
```

Or install only a subproject:

```bash
# Client
cd client && npm install

# Admin
cd admin && npm install

# Server
cd server && npm install
```

### 2. Configure the backend

Follow the detailed backend configuration steps in [`server/README.md`](../server/README.md). That document explains how to create `server/.env`, set `DIRECT_LINE_SECRET`, `ADMIN_TOKEN`, and other required variables.

### 3. Run in development

```bash
# From the repository root: starts client + server + admin (if configured)
npm run dev

# Or run a single project, e.g. admin:
cd admin && npm run dev
```

The client runs on a Vite dev server; the admin dashboard runs on its own Vite dev server (default ports shown in each subproject README). The server listens on port 3000 by default.

---

## 🔌 API / Endpoints

See [`server/README.md`](./server/README.md) for the API endpoints and usage. The server proxies Direct Line endpoints used by the client and exposes admin endpoints for feedback and conversations.

---

## 🧠 Developer notes

- Client sessionStorage keys, chat startup flow, and other client-specific notes are in [`client/README.md`](./client/README.md).
- Admin auth and UX details are in [`admin/README.md`](./admin/README.md) (the admin uses `X-Admin-Token`).
- Server configuration and secrets are documented in [`server/README.md`](./server/README.md) — the canonical place for any backend-related setup.

---

## 🛠️ Troubleshooting (common)

- Server exits on start: `DIRECT_LINE_SECRET` missing from `server/.env` — see `server/README.md`.
- Admin login fails: ensure `ADMIN_TOKEN` in `server/.env` matches the value used in the admin login form.
- Empty dashboard: verify the server is running and has conversation/feedback data.

---

<div align="center">
  <sub>Built for quick operational visibility into OPOTIN chatbot quality.</sub>
</div>
