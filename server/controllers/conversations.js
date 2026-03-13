const {
  fetchConversationById,
  fetchAllConversations,
} = require('../services/conversations');

function getConversationByIdController(req, res) {
  try {
    const { id } = req.params;
    const conversation = fetchConversationById(Number(id));

    if (!conversation) {
      return res.status(404).json({ error: 'Conversation not found' });
    }

    return res.status(200).json(conversation);
  } catch (error) {
    return res.status(400).json({ error: error.message });
  }
}

function getAllConversationsController(_, res) {
  try {
    const conversations = fetchAllConversations();
    return res.status(200).json(conversations);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
}

module.exports = {
  getConversationByIdController,
  getAllConversationsController,
};
