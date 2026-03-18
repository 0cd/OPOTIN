# OPOTIN Direct Line Node.js Server

This server acts as a bridge between a client and a Copilot Studio agent using the Direct Line API. It also stores conversation IDs in a local SQLite database.

## Setup

1. **Install dependencies:**

   ```sh
   npm install
   ```

2. **Configure environment variables:**

   Copy `env.TEMPLATE` to `.env` and fill in the values:

   ```sh
   cp env.TEMPLATE .env
   ```

   | Variable             | Description                                                         |
   | -------------------- | ------------------------------------------------------------------- |
   | `DIRECT_LINE_SECRET` | Secret key from your Azure Bot / Copilot Studio Direct Line channel |
   | `ADMIN_TOKEN`        | Token required to access the conversation storage endpoints         |
   | `PORT`               | Port to run the server on (default: `3000`)                         |

3. **Start the server:**

   ```sh
   npm start
   ```

   The SQLite database will be created automatically at `data/database.db`.

## API Endpoints

### Direct Line

| Method | Endpoint                                      | Description                                                                |
| ------ | --------------------------------------------- | -------------------------------------------------------------------------- |
| `POST` | `/conversation`                               | Start a new Direct Line conversation. Persists `conversationId` to SQLite. |
| `POST` | `/conversation/:conversationId`               | Send a message to the agent                                                |
| `GET`  | `/conversation/:conversationId`               | Get all activities in a conversation                                       |
| `POST` | `/conversation/:conversationId/refresh-token` | Refresh the Direct Line token                                              |

**Start conversation** returns: `conversationId`, `token`, `expires_in`, `streamUrl`

**Send message** body:

```json
{ "text": "your message", "from": "user-id" }
```

(`from` is optional, defaults to `"student"`)

**Refresh token** requires:

```
Authorization: Bearer {token}
```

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

### Feedback 

| Method | Endpoint                     | Description                                                 |
| ------ | ---------------------------- | ----------------------------------------------------------- |
| `POST` | `/feedback/:conversationId`  | Submit feedback for a conversation                          |
| `GET`  | `/feedback`                  | Get all feedback entries (requires `X-Admin-Token` header)  |

**Submit feedback** body:

```json
{ "rating": 4 }
```

(`rating` is an integer from 1 to 5)

## Notes

- Add logging
- Rewrite this in Go
