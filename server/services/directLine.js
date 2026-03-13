const axios = require('axios');
const { storeConversation } = require('./conversations');

const DIRECT_LINE_SECRET = process.env.DIRECT_LINE_SECRET;
const DIRECT_LINE_URL = 'https://europe.directline.botframework.com/v3/directline';

async function startConversation() {
  const response = await axios.post(
    `${DIRECT_LINE_URL}/conversations`,
    {},
    {
      headers: {
        Authorization: `Bearer ${DIRECT_LINE_SECRET}`,
      },
    }
  );

  const { conversationId } = response.data;
  if (conversationId) {
    storeConversation(conversationId);
  }

  return response.data;
}

async function refreshConversationToken(conversationId, token) {
  const response = await axios.post(
    `${DIRECT_LINE_URL}/tokens/refresh`,
    { conversationId },
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  return response.data;
}

async function sendMessageToConversation(conversationId, text, from) {
  const response = await axios.post(
    `${DIRECT_LINE_URL}/conversations/${conversationId}/activities`,
    {
      type: 'message',
      from: { id: from || 'student', name: 'student' },
      text,
    },
    {
      headers: {
        Authorization: `Bearer ${DIRECT_LINE_SECRET}`,
      },
    }
  );

  return response.data;
}

async function getConversationActivities(conversationId) {
  const response = await axios.get(
    `${DIRECT_LINE_URL}/conversations/${conversationId}/activities`,
    {
      headers: {
        Authorization: `Bearer ${DIRECT_LINE_SECRET}`,
      },
    }
  );

  return response.data;
}

module.exports = {
  startConversation,
  refreshConversationToken,
  sendMessageToConversation,
  getConversationActivities,
};
