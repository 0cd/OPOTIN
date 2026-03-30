const {
  getAllConversations,
  getConversationById,
  updateConversationRating: repoUpdateConversationRating,
  updateConversationActivities: repoUpdateConversationActivities,
  getConversationByConversationId,
  getRatingCounts,
} = require('../repositories/conversations')

const { getConversationActivities } = require('./directLine.js')

function fetchConversationById(id) {
  if (!id) throw new Error('Conversation ID is required')

  const conversation = getConversationById(id)
  if (!conversation) return null

  try {
    const parsed = JSON.parse(conversation.activities)
    conversation.activities = parsed
  } catch (err) {
    console.error('Failed to parse activities JSON: ', err)
    conversation.activities = []
  }

  return conversation
}

function fetchAllConversations() {
  return getAllConversations()
}

function storeActivities(conversationID, activities) {
  if (!conversationID || typeof conversationID !== 'string') {
    throw new Error('conversation_id must be a non-empty string')
  }
  if (!Array.isArray(activities)) {
    throw new Error('activities must be an array')
  }

  const activitiesJson = JSON.stringify(activities)
  console.log(activitiesJson)
  const result = repoUpdateConversationActivities(conversationID, activitiesJson)
  return result
}

async function updateConversationRating(conversationID, rating) {
  if (!conversationID) throw new Error('Conversation ID is required')
  if (typeof rating !== 'number' || rating < 0 || rating > 5) {
    throw new Error('Rating must be a number between 0 and 5')
  }

  const conversation = getConversationByConversationId(conversationID)
  if (!conversation) {
    throw new Error('Conversation not found')
  }
  if (conversation.rating !== 0) {
    throw new Error('Rating has already been set for this conversation')
  }

  try {
    const data = await getConversationActivities(conversationID)
    if (data && Array.isArray(data.activities)) {
      try {
        storeActivities(conversationID, data.activities)
      } catch (err) {
        throw new Error('Failed to store activities: ', err)
      }
    }
  } catch (err) {
    throw new Error('Failed to fetch activities from Direct Line: ', err)
  }

  const result = repoUpdateConversationRating(conversationID, rating)
  return result
}

function calculateAverageRating() {
  const counts = getRatingCounts()
  const nonZeroEntries = Object.entries(counts).filter(([rating]) => Number(rating) !== 0)
  const total = nonZeroEntries.reduce((sum, [rating, count]) => sum + Number(rating) * count, 0)
  const numRatings = nonZeroEntries.reduce((sum, [, count]) => sum + count, 0)
  const average = numRatings > 0 ? total / numRatings : 0

  return { counts, average }
}

module.exports = {
  fetchConversationById,
  fetchAllConversations,
  updateConversationRating,
  storeActivities,
  calculateAverageRating,
}
