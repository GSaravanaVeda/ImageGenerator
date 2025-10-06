const express = require('express');
const bodyParser = require('body-parser');
const {GoogleAuth} = require('google-auth-library');
const fetch = require('node-fetch');
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '..', '.env') });

const cors = require('cors');
const app = express();
app.use(bodyParser.json());
// Allow the frontend origin to call the proxy (adjust if your frontend runs on a different origin)
app.use(cors({ origin: process.env.FRONTEND_ORIGIN || 'http://localhost:3001' }));

const PORT = process.env.SERVER_PORT || 4000;

app.post('/api/generate-image', async (req, res) => {
  const { prompt, size } = req.body;
  if (!prompt) return res.status(400).json({ error: 'Missing prompt' });

  try {
    const auth = new GoogleAuth({ scopes: 'https://www.googleapis.com/auth/cloud-platform' });
    const client = await auth.getClient();
    const url = process.env.REACT_APP_GOOGLE_ENDPOINT;
    if (!url) return res.status(500).json({ error: 'REACT_APP_GOOGLE_ENDPOINT not set' });

    const token = await client.getAccessToken();
    const accessToken = token && token.token ? token.token : token;
    if (!accessToken) return res.status(500).json({ error: 'Failed to obtain access token' });

    const payload = { prompt, size };

    const googleRes = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${accessToken}`,
      },
      body: JSON.stringify(payload),
    });

  const contentType = googleRes.headers.get('content-type') || 'text/plain';
  const data = await googleRes.buffer();
  // Forward status, content-type and body
  res.status(googleRes.status).set('Content-Type', contentType).send(data);
  } catch (err) {
    console.error('Proxy error:', err);
    res.status(500).json({ error: String(err) });
  }
});

app.listen(PORT, () => console.log(`Server listening on http://localhost:${PORT}`));
