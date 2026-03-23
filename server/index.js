const dotenvResult = require('dotenv').config()
if (dotenvResult.error) {
  console.error('FATAL: .env file is missing or unreadable.')
  process.exit(1)
}

if (!process.env.DIRECT_LINE_SECRET) {
  console.error('FATAL: DIRECT_LINE_SECRET is not set in .env file.')
  process.exit(1)
}

if (!process.env.ADMIN_TOKEN) {
  console.error('FATAL: ADMIN_TOKEN is not set in .env file.')
  process.exit(1)
}

const express = require('express')
const cors = require('cors')
const requireAdminToken = require('./middleware/requireAdminToken')
const {
  initializeConversationController,
  refreshTokenController,
  sendMessageController,
  getActivitiesController,
} = require('./controllers/directLine')
const {
  getConversationByIdController,
  getAllConversationsController,
  updateConversationRatingController,
  calculateAverageRatingController,
} = require('./controllers/conversations')

const app = express()
app.use(cors())
app.use(express.json())

// Direct Line endpoints
app.post('/conversation', initializeConversationController)
app.post('/conversation/:conversationId/refresh-token', refreshTokenController)
app.post('/conversation/:conversationId', sendMessageController)
app.get('/conversation/:conversationId', getActivitiesController)

app.post('/feedback/:conversationId', updateConversationRatingController)

// Admin endpoints (requires X-Admin-Token header)
app.get('/conversations', requireAdminToken, getAllConversationsController)
app.get('/conversations/:id', requireAdminToken, getConversationByIdController)
app.get('/feedback', requireAdminToken, calculateAverageRatingController)

// Health check
app.get('/', (_, res) => {
  res.send('OK')
})

// Start server
const PORT = process.env.PORT || 3000
app.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`)
})
