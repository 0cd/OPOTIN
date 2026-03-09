<div align="center">

# <img src="client/public/favicon.ico" height="32"/> OPOTIN — Student's Guide Chatbot

<p align="center">
  A lightweight monorepo powering a student-facing chat assistant built on React + Vite and a Node.js proxy server bridging the client to a <strong>Copilot Studio</strong> agent via the <strong>Microsoft Direct Line API</strong>.
</p>

<br/>

<!-- Technology badges -->

![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![TailwindCSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express-000000?style=for-the-badge&logo=express&logoColor=white)
![Copilot Studio](https://img.shields.io/badge/Copilot_Studio-4e008e?style=for-the-badge&logo=microsoft&logoColor=white)

<br/>

</div>

---

## ✨ Highlights

- **Responsive chat widget** with message persistence via `sessionStorage`
- **Secure server proxy** — the Direct Line secret never reaches the browser
- **Fast local dev** with Vite and a minimal Express server
- **Auto-reconnect logic** with backoff on network failures

---

## 📁 Project Structure

```
opotin/
├── client/                   # React + Vite frontend
│   ├── public/images/        # Static assets (hero, cards)
│   ├── src/
│   │   └── components/
│   │       ├── Chatbot.tsx       # Core chat logic & WebSocket
│   │       ├── ChatHeader.tsx    # Header UI component
│   │       └── BackgroundPage.tsx
│   ├── index.html
│   └── package.json
├── server/                   # Node.js Express proxy
│   ├── index.js              # API routes & Direct Line bridge
│   ├── env.TEMPLATE          # Environment variable template
│   └── README.md
└── package.json              # Root scripts (concurrently)
```

---

## 🚀 Quick Start

### 1. Install dependencies

Install everything from the repository root:

```sh
# Install root dev dependency (concurrently)
npm install

# Install both client and server at once
npm run install-all
```

Or install separately:

```sh
# Client
cd client && npm install

# Server
cd server && npm install
```

### 2. Configure the server

Copy the environment template and fill in your credentials:

```sh
cp server/env.TEMPLATE server/.env
```

Open `server/.env` and set at minimum:

```env
DIRECT_LINE_SECRET=your_direct_line_secret
PORT=3000   # optional, defaults to 3000
```

> ⚠️ The server will **exit immediately** if `DIRECT_LINE_SECRET` is missing. See [`server/index.js`](server/index.js) for the check.

### 3. Run in development

```sh
# In the root of the repository
npm run dev
```

This concurrently starts the **Vite dev server** (client) and the **Express server** (API proxy).

---

## 🔌 API Endpoints

The Express server exposes the following endpoints used by the client:

| Method | Endpoint                                      | Description                           |
| ------ | --------------------------------------------- | ------------------------------------- |
| `POST` | `/conversation`                               | Create a new Direct Line conversation |
| `POST` | `/conversation/:conversationId`               | Send a message                        |
| `GET`  | `/conversation/:conversationId`               | Fetch activities                      |
| `POST` | `/conversation/:conversationId/refresh-token` | Refresh the conversation token        |

---

## 🏗️ Build & Preview

```sh
cd client
npm run build
npm run preview
```

For production, host the built client statically and run the server separately — ensure all environment variables are set in your deployment environment.

---

## 🧠 Developer Notes

### Client state (sessionStorage)

The chat widget persists its state across page reloads using three session keys:

| Key                    | Contents                     |
| ---------------------- | ---------------------------- |
| `opotin_chat_messages` | Rendered message history     |
| `opotin_conversation`  | Active conversation metadata |
| `opotin_watermark`     | Last-seen activity watermark |

### Chat startup flow

```
initializeConversation()  →  connectWebSocket()  →  ready to sendMessage()
```

All chat logic lives in [`client/src/components/Chatbot.tsx`](client/src/components/Chatbot.tsx), including `clearChat()` for resetting the session.

### Server proxy

[`server/index.js`](server/index.js) proxies all Direct Line requests using `axios`, injecting the secret from environment variables so the browser is never exposed to it.

---

## 🛠️ Troubleshooting

| Symptom                           | Fix                                                                       |
| --------------------------------- | ------------------------------------------------------------------------- |
| Server exits immediately on start | `DIRECT_LINE_SECRET` is missing from `.env`                               |
| Conversation fails to start       | Check network connectivity; the client retries with backoff automatically |
| Stale messages showing            | Clear sessionStorage or call `clearChat()`                                |

---

<div align="center">
  <sub>Built with ❤️ to make student onboarding a little easier.</sub>
</div>
