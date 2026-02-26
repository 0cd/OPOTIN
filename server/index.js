const dotenvResult = require('dotenv').config();
if (dotenvResult.error) {
  console.error('FATAL: .env file is missing or unreadable.');
  process.exit(1);
}

if (!process.env.DIRECT_LINE_SECRET) {
  console.error('FATAL: DIRECT_LINE_SECRET is not set in .env file.');
  process.exit(1);
}

const express = require('express');
const cors = require('cors');
const axios = require('axios');
const app = express();
app.use(cors());
app.use(express.json());

const DIRECT_LINE_SECRET = process.env.DIRECT_LINE_SECRET;
const DIRECT_LINE_URL = 'https://directline.botframework.com/v3/directline';

// Start a new Direct Line conversation
app.post('/conversation', async (_, res) => {
  try {
    const response = await axios.post(
      `${DIRECT_LINE_URL}/conversations`,
      {},
      {
        headers: {
          Authorization: `Bearer ${DIRECT_LINE_SECRET}`,
        },
      }
    );
    res.json(response.data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Refresh Direct Line token for a conversation
app.post('/conversation/:conversationId/refresh-token', async (req, res) => {
  const { conversationId } = req.params;
  const token = req.get('Authorization').split(' ').at(1)
  try {
    const response = await axios.post(
      `${DIRECT_LINE_URL}/tokens/refresh`,
      { conversationId },
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );
    res.json(response.data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Send a message to the Copilot Studio agent
app.post('/conversation/:conversationId', async (req, res) => {
  const { conversationId } = req.params;
  const { text, from } = req.body;
  try {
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
    res.json(response.data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get activities from the conversation
app.get('/conversation/:conversationId', async (req, res) => {
  const { conversationId } = req.params;
  try {
    const url = `${DIRECT_LINE_URL}/conversations/${conversationId}/activities`;
    const response = await axios.get(url, {
      headers: {
        Authorization: `Bearer ${DIRECT_LINE_SECRET}`,
      },
    });
    res.json(response.data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Health check
app.get('/', (req, res) => {
  res.send('OK');
});

// Start server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
});
