const db = require('../db');

function getConversation(id) {
  const result = db.prepare('SELECT * FROM conversations WHERE id = ?').get(id)
  return result
}

function getAllConversations() {
  const result = db.prepare('SELECT * FROM conversations ORDER BY id DESC').all()
  return result
}

function createConversation(conversation_id) {
  const result = db.prepare('INSERT INTO conversations (conversation_id) VALUES (?)').run(conversation_id)
  return result
}

module.exports = {
  getConversation,
  getAllConversations,
  createConversation,
};