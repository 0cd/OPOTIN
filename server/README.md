<div align="center">

# <img src="../client/public/favicon.ico" height="32"/> OPOTIN Server

A Node.js Express server that acts as a secure Direct Line proxy between the chat client and a Copilot Studio agent, with SQLite-backed conversation storage and a feedback API.

<br/>

![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express-000000?style=for-the-badge&logo=express&logoColor=white)
![SQLite](https://img.shields.io/badge/SQLite-003B57?style=for-the-badge&logo=sqlite&logoColor=white)

</div>

---

## ✨ Highlights

- **Secure Direct Line proxy**: secrets stay server-side, never exposed to the browser
- **SQLite-backed storage**: conversation IDs persisted automatically at `data/database.db`
- **Feedback API**: accepts 1–5 star ratings per conversation
- **Admin endpoints**: protected by `X-Admin-Token` for dashboard integration

---

## 🚀 Quick Start

### 0. Prerequisites

Node version 20 (e.g., 20.19.0 works)

### 1. Install dependencies

```sh
npm install
```

### 2. Configure environment variables

Copy `env.TEMPLATE` to `.env` and fill in the values:

```sh
cp env.TEMPLATE .env
```

| Variable             | Description                                                         |
| -------------------- | ------------------------------------------------------------------- |
| `DIRECT_LINE_SECRET` | Secret key from your Azure Bot / Copilot Studio Direct Line channel |
| `ADMIN_TOKEN`        | Token required to access the admin-protected endpoints              |
| `PORT`               | Port to run the server on (default: `3000`)                         |

### 3. Start the server

```sh
npm start
```

The SQLite database will be created automatically at `data/database.db`.

---

## 🔌 API Endpoints

### Direct Line

| Method | Endpoint                                      | Description                                                              |
| ------ | --------------------------------------------- | ------------------------------------------------------------------------ |
| `POST` | `/conversation`                               | Start a new Direct Line conversation. Stores `conversationId` to SQLite. |
| `POST` | `/conversation/:conversationId`               | Send a message to the agent                                              |
| `POST` | `/conversation/:conversationId/refresh-token` | Refresh the Direct Line token                                            |

**Start conversation** returns: `conversationId`, `token`, `expires_in`, `streamUrl`

**Send message** body:

```json
{ "text": "your message", "from": "user-id" }
```

`from` is optional and defaults to `"student"`.

**Refresh token** requires:

```
Authorization: Bearer {token}
```

---

### Conversation Storage

These endpoints require the `X-Admin-Token` header set to the value of `ADMIN_TOKEN`.

| Method | Endpoint             | Description                            |
| ------ | -------------------- | -------------------------------------- |
| `GET`  | `/conversations`     | List all stored conversations          |
| `GET`  | `/conversations/:id` | Get a stored conversation by DB row ID |

**Header required:**

```
X-Admin-Token: your-admin-token
```

---

### Feedback

| Method | Endpoint                    | Description                                                |
| ------ | --------------------------- | ---------------------------------------------------------- |
| `POST` | `/feedback/:conversationId` | Submit a rating for a conversation                         |
| `GET`  | `/feedback`                 | Get all feedback entries (requires `X-Admin-Token` header) |

**Submit feedback** body:

```json
{ "rating": 4 }
```

`rating` is an integer from 1 to 5.

---

## 🛠️ Available Scripts

```sh
npm start    # Start the Express server (default port: 3000)
```

---

## 🛠️ Troubleshooting

| Symptom                           | Fix                                                                  |
| --------------------------------- | -------------------------------------------------------------------- |
| Server exits immediately on start | `DIRECT_LINE_SECRET` is missing or empty in `server/.env`            |
| Admin login fails                 | Ensure `ADMIN_TOKEN` in `.env` matches the `X-Admin-Token` header    |
| No conversations in dashboard     | Verify at least one chat session has been started through the client |

---

## 🧠 Developer Notes

- Add logging
- Rewrite this in Go

---

## 👀 See Also

- Chat frontend: [`client/README.md`](../client/README.md)
- Admin dashboard (monitoring & analytics): [`admin/README.md`](../admin/README.md)

---

<div align="center">
  <sub>Built for quick operational visibility into OPOTIN chatbot quality.</sub>
</div>
