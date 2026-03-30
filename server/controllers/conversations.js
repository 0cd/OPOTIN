const {
  fetchConversationById,
  fetchAllConversations,
  updateConversationRating,
  calculateAverageRating,
  getActivitiesByConversationId,
} = require('../services/conversations')

function getConversationByIdController(req, res) {
  try {
    const { id } = req.params
    const conversation = fetchConversationById(Number(id))

    if (!conversation) {
      return res.status(404).json({ error: 'Conversation not found' })
    }

    return res.status(200).json(conversation)
  } catch (error) {
    return res.status(400).json({ error: error.message })
  }
}

function getAllConversationsController(_, res) {
  try {
    const conversations = fetchAllConversations()
    return res.status(200).json(conversations)
  } catch (error) {
    return res.status(500).json({ error: error.message })
  }
}

async function updateConversationRatingController(req, res) {
  try {
    const { conversationId } = req.params
    const { rating } = req.body

    const result = await updateConversationRating(conversationId, rating)
    return res.status(200).json(result)
  } catch (error) {
    return res.status(400).json({ error: error.message })
  }
}

function calculateAverageRatingController(_, res) {
  try {
    const { counts, average } = calculateAverageRating()

    return res.status(200).json({ counts, average })
  } catch (error) {
    return res.status(500).json({ error: error.message })
  }
}

function getActivitiesByConversationIdController(req, res) {
  try {
    const { conversationId } = req.params
    const activities = getActivitiesByConversationId(conversationId)
    if (activities === null) {
      return res.status(404).json({ error: 'Conversation not found' })
    }
    return res.status(200).json({ activities })
  } catch (error) {
    return res.status(400).json({ error: error.message })
  }
}

module.exports = {
  getConversationByIdController,
  getAllConversationsController,
  updateConversationRatingController,
  calculateAverageRatingController,
  getActivitiesByConversationIdController,
}
