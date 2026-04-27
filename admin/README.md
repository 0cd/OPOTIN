<div align="center">

# <img src="public/favicon.ico" height="32"/> OPOTIN Admin Dashboard

A React + Vite admin interface for monitoring chatbot quality, viewing rated conversations, and tracking feedback metrics from the OPOTIN backend.

<br/>

![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![TailwindCSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)

</div>

---

## ✨ Highlights

- **Protected admin access** using `X-Admin-Token` (stored in `sessionStorage` after a successful login)
- **Feedback analytics dashboard** with average rating, distribution bars, donut chart, and summary cards
- **Conversation insights** list for rated conversations with sorting by date and rating
- **Fast local development** with Vite + proxy to the Node.js backend

---

## 📁 Project Structure

```
admin/
├── src/
│   ├── components/
│   │   ├── AdminTokenForm.tsx        # Admin login form
│   │   ├── StatisticsDashboard.tsx   # Overview tab with rating analytics
│   │   ├── ConversationsList.tsx     # Rated conversations tab
│   │   └── ConversationCard.tsx      # Individual conversation details
│   ├── context/
│   │   └── AdminTokenContext.tsx     # Token persistence via sessionStorage
│   ├── App.tsx                       # App shell + data loading logic
│   └── types.ts                      # Shared app/domain types
├── vite.config.ts                    # Dev server + API proxy (/feedback, /conversations)
└── package.json
```

---

## 🚀 Quick Start

### 0. Prerequisites

Node version 20 (e.g., 20.19.0 works)

### 1. Install dependencies

From the repository root:

```sh
npm install
npm run install-all
```

Or only for the admin app:

```sh
cd admin
npm install
```

### 2. Configure the backend

The admin app requires a running backend server. See [`server/README.md`](../server/README.md) for full setup instructions, required environment variables, and troubleshooting steps.

For quick reference, copy the template:

```sh
cp server/env.TEMPLATE server/.env
```

### 3. Start the development server

Run everything from the monorepo root (client + server + admin):

```sh
npm run dev
```

Or run only the admin app (requires the server running separately):

```sh
cd admin
npm run dev
```

The admin app runs on **http://localhost:5174** by default.

---

## ⚙️ Configuration

The Vite dev server proxies `/feedback` and `/conversations` to `http://localhost:3000`.

The admin dashboard uses these backend endpoints:

| Method | Endpoint         | Auth Header     | Description                       |
| ------ | ---------------- | --------------- | --------------------------------- |
| `GET`  | `/feedback`      | `X-Admin-Token` | Returns rating counts and average |
| `GET`  | `/conversations` | `X-Admin-Token` | Returns stored conversation rows  |

---

## 🛠️ Available Scripts

```sh
npm run dev      # Start Vite dev server on port 5174
npm run build    # Type-check and build for production
npm run preview  # Preview production build
npm run lint     # Run ESLint
```

---

## 🧠 Developer Notes

### Auth flow

1. User enters the admin password in `AdminTokenForm`.
2. The app sends all requests with the `X-Admin-Token` header.
3. The token is persisted in `sessionStorage` only if the initial load succeeds.
4. The token is stored under the key `opotin_admin_token`.

### Dashboard tabs

- **Overview** — rating distribution, average, and summary insights
- **Conversations** — rated-only list with sorting controls

### Data refresh

The refresh button in the navbar re-fetches both `/feedback` and `/conversations` in parallel.

---

## 🏗️ Build & Preview

```sh
cd admin
npm run build
npm run preview
```

For production deployment, serve the generated static assets and ensure the backend is reachable by the frontend.

---

## 🛠️ Troubleshooting

| Symptom                           | Fix                                                                   |
| --------------------------------- | --------------------------------------------------------------------- |
| Login always fails                | Check `ADMIN_TOKEN` in `server/.env` and ensure it matches the input  |
| Empty dashboard after login       | Verify the server is running on port `3000` and has conversation data |
| `Failed to load feedback` error   | Confirm the proxy target and backend availability (`/feedback`)       |
| CORS/proxy confusion in local dev | Run via the Vite dev server (`npm run dev`) so proxy rules apply      |

---

## 👀 See Also

- Backend configuration and setup: [`server/README.md`](../server/README.md)
- Chat frontend: [`client/README.md`](../client/README.md)

---

<div align="center">
  <sub>Built for quick operational visibility into OPOTIN chatbot quality.</sub>
</div>
