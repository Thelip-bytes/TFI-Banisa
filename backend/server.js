const express = require('express');
const app = express();
const port = 3000;

// A simple API endpoint
app.get('/api/game-data', (req, res) => {
  res.json({ level: 1, playerName: 'Guest', score: 0 });
});

app.get('/', (req, res) => {
  res.send('Hello from the game backend!');
});

app.listen(port, () => {
  console.log(`Backend server running at http://localhost:${port}`);
});
