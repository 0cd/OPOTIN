const {
  startConversation,
  refreshConversationToken,
  sendMessageToConversation,
  getConversationActivities,
} = require('../services/directLine');

function upstreamError(error) {
  const status = error.response?.status || 500;
  const body = error.response?.data || { error: error.message };
  return { status, body };
}

async function initializeConversationController(_, res) {
  try {
    const data = await startConversation();
    return res.json(data);
  } catch (error) {
    const { status, body } = upstreamError(error);
    return res.status(status).json(body);
  }
}

async function refreshTokenController(req, res) {
  const { conversationId } = req.params;
  const token = req.get('Authorization').split(' ').at(1);

  if (!token) {
    return res.status(400).json({ error: 'Missing bearer token in Authorization header' });
  }

  try {
    const data = await refreshConversationToken(conversationId, token);
    return res.json(data);
  } catch (error) {
    const { status, body } = upstreamError(error);
    return res.status(status).json(body);
  }
}

async function sendMessageController(req, res) {
  const { conversationId } = req.params;
  const { text, from } = req.body;

  if (!text) {
    return res.status(400).json({ error: 'text is required' });
  }

  try {
    const data = await sendMessageToConversation(conversationId, text, from);
    return res.json(data);
  } catch (error) {
    const { status, body } = upstreamError(error);
    return res.status(status).json(body);
  }
}

async function getActivitiesController(req, res) {
  const { conversationId } = req.params;

  try {
    const data = await getConversationActivities(conversationId);
    return res.json(data);
  } catch (error) {
    const { status, body } = upstreamError(error);
    return res.status(status).json(body);
  }
}

module.exports = {
  initializeConversationController,
  refreshTokenController,
  sendMessageController,
  getActivitiesController,
};
