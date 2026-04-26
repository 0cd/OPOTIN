<div align="center">

# <img src="public/favicon.ico" height="32"/> OPOTIN Client

A React + Vite frontend for the TAMK Student Guide Assistant — a lightweight chat UI that connects to the OPOTIN backend via a Direct Line proxy.

<br/>

![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![TailwindCSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)

</div>

---

## ✨ Highlights

- **Real-time WebSocket chat** with Direct Line via the local `server` proxy
- **Persistent session storage** for messages and conversation metadata
- **Markdown rendering** for bot messages and rich content support

---

## 📁 Project Structure

```
client/
├── public/                 # Static assets (images, favicon)
├── src/
│   ├── components/         # React components (Chatbot, UI bits)
│   ├── utils/              # Helpers (formatting timestamps, markdown)
│   ├── types.ts            # Type definitions
│   ├── App.tsx             # Root component
│   └── main.tsx            # App entry point
├── index.html
├── vite.config.ts
└── package.json
```

---

## 🚀 Quick Start

### 0. Prerequisites

Node version 20 (e.g., 20.19.0 works)

### 1. Install dependencies

```sh
npm install
```

### 2. Configure the backend

The frontend requires a running backend server. See [`server/README.md`](../server/README.md) for full setup instructions, required environment variables, and troubleshooting steps.

For quick reference, copy the template:

```sh
cp server/env.TEMPLATE server/.env
```

### 3. Start the development server

```sh
npm run dev
```

The app runs on **http://localhost:5173** by default and expects the backend on port `3000`.

---

## ⚙️ Configuration

- **Server URL** — the frontend proxies API calls to `http://localhost:3000`. If you need to override this, update the `SERVER_URL` constant in `src/components/Chatbot.tsx`.
- **Global styles** — CSS variables are defined in `src/global.css`.

### Session storage keys

| Key                    | Contents                                     |
| ---------------------- | -------------------------------------------- |
| `opotin_chat_messages` | Chat history                                 |
| `opotin_conversation`  | Conversation metadata                        |
| `opotin_watermark`     | Direct Line watermark used for deduplication |

---

## 🛠️ Available Scripts

```sh
npm run dev      # Start Vite dev server (default port: 5173)
npm run build    # Production build
npm run preview  # Preview production build
npm run lint     # Run ESLint
```

---

## 🧠 Developer Notes

### Chat connection

The client opens a WebSocket connection to the Direct Line channel through the local `server` proxy rather than connecting to Azure directly. This keeps secrets server-side and allows the backend to attach conversation metadata before forwarding messages.

### Message deduplication

The Direct Line watermark (`opotin_watermark`) is persisted in `sessionStorage` so that a page refresh does not re-deliver already-seen messages.

---

## 🏗️ Build & Preview

```sh
cd client
npm run build
npm run preview
```

For production deployment, serve the generated static assets and ensure the backend is reachable by the frontend.

---

## 🛠️ Troubleshooting

| Symptom                     | Fix                                                                                          |
| --------------------------- | -------------------------------------------------------------------------------------------- |
| Chat doesn't connect        | Ensure the `server` is running on port `3000`; see [`server/README.md`](../server/README.md) |
| Stale or duplicate messages | Clear `sessionStorage` or use the app's **Clear conversation** control                       |

---

## 👀 See Also

- Backend configuration and setup: [`server/README.md`](../server/README.md)
- Admin dashboard (monitoring & analytics): [`admin/README.md`](../admin/README.md)
