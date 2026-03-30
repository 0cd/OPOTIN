const db = require('../db')

function getConversationById(id) {
  const result = db.prepare('SELECT * FROM conversations WHERE id = ?').get(id)
  return result
}

function getConversationByConversationId(conversation_id) {
  const result = db.prepare('SELECT * FROM conversations WHERE conversation_id = ?').get(conversation_id)
  return result
}

function getAllConversations() {
  const result = db.prepare('SELECT id, conversation_id, rating, created_at FROM conversations ORDER BY id DESC').all()
  return result
}

function createConversation(conversation_id) {
  const result = db.prepare('INSERT INTO conversations (conversation_id) VALUES (?)').run(conversation_id)
  return result
}

function updateConversationRating(conversation_id, rating) {
  const result = db
    .prepare('UPDATE conversations SET rating = ? WHERE conversation_id = (?)')
    .run(rating, conversation_id)
  return result
}

function updateConversationActivities(conversation_id, activitiesJson) {
  const result = db
    .prepare('UPDATE conversations SET activities = ? WHERE conversation_id = ?')
    .run(activitiesJson, conversation_id)
  return result
}

function getRatingCounts() {
  const rows = db.prepare('SELECT rating, COUNT(*) as count FROM conversations GROUP BY rating').all()
  const counts = { 0: 0, 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 }
  for (const row of rows) {
    counts[row.rating] = row.count
  }
  return counts
}

module.exports = {
  getConversationById,
  getConversationByConversationId,
  getAllConversations,
  createConversation,
  updateConversationRating,
  updateConversationActivities,
  getRatingCounts,
}
