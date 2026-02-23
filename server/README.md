# OPOTIN Direct Line Node.js Server

This server acts as a bridge between a client and a Copilot Studio agent using the Direct Line API.

## Setup

1. **Install dependencies:**
   ```sh
   npm install
   ```
2. **Set your Direct Line secret:**
   - Set the `DIRECT_LINE_SECRET` environment variable, or edit `index.js` to include your secret.

3. **Start the server:**
   ```sh
   npm start
   ```

## API Endpoints

- `POST /conversation` - Start a new conversation
  - Returns: `conversationId`, `token`, `expires_in` and a `streamUrl` (WebSocket URL for real-time communication)
- `POST /conversation/:conversationId` - Send a message
  - Body: `{ "text": "your message", "from": "user-id" }` (`from` is optional)
- `GET /conversation/:conversationId` - Get activities
- `POST /conversation/:conversationId/refresh-token` - Refresh Direct Line token
  - Header: `Authorization: Bearer {token}`

## Notes & Todos

- Maybe add a storage for conversationIDs?
- Add logging
- Rewrite this in Go
