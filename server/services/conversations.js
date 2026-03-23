const {
  createConversation,
  getAllConversations,
  getConversationById,
  updateConversationRating: repoUpdateConversationRating,
  getConversationByConversationId,
  getRatingCounts,
} = require('../repositories/conversations')

function fetchConversationById(id) {
  if (!id) throw new Error('Conversation ID is required')
  return getConversationById(id)
}

function fetchAllConversations() {
  return getAllConversations()
}

function storeConversation(conversationID) {
  if (!conversationID || typeof conversationID !== 'string') {
    throw new Error('conversation_id must be a non-empty string')
  }

  const insertResult = createConversation(conversationID)
  return {
    id: insertResult.lastInsertRowid,
    conversation_id: conversationID,
  }
}

function updateConversationRating(conversationID, rating) {
  if (!conversationID) throw new Error('Conversation ID is required')
  if (typeof rating !== 'number' || rating < 0 || rating > 5) {
    throw new Error('Rating must be a number between 0 and 5')
  }

  const conversation = getConversationByConversationId(conversationID)
  if (conversation.rating !== 0) {
    throw new Error('Rating has already been set for this conversation')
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
  storeConversation,
  updateConversationRating,
  calculateAverageRating,
}
