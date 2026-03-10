const {
  createConversation,
  getAllConversations,
  getConversation,
} = require('../repositories/conversations');

function fetchConversationById(id) {
  if (!id) throw new Error('Conversation ID is required');
  return getConversation(id);
}

function fetchAllConversations() {
  return getAllConversations();
}

function storeConversation(conversationID) {
  if (!conversationID || typeof conversationID !== 'string') {
    throw new Error('conversation_id must be a non-empty string');
  }

  const insertResult = createConversation(conversationID);
  return {
    id: insertResult.lastInsertRowid,
    conversation_id: conversationID,
  };
}

module.exports = {
  fetchConversationById,
  fetchAllConversations,
  storeConversation,
};