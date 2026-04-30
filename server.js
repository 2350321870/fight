const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname)));

let highScores = [
  { name: 'PLAYER1', score: 10000 },
  { name: 'PLAYER2', score: 8500 },
  { name: 'PLAYER3', score: 6000 },
  { name: 'PLAYER4', score: 4500 },
  { name: 'PLAYER5', score: 2000 }
];

app.get('/api/scores', (req, res) => {
  res.json({ success: true, scores: highScores });
});

app.post('/api/scores', (req, res) => {
  const { name, score } = req.body;
  
  if (typeof name !== 'string' || typeof score !== 'number') {
    return res.status(400).json({ success: false, message: 'Invalid data' });
  }

  highScores.push({ name: name.toUpperCase().substring(0, 8), score });
  highScores.sort((a, b) => b.score - a.score);
  highScores = highScores.slice(0, 10);

  res.json({ success: true, scores: highScores });
});

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(PORT, () => {
  console.log(`🚀 雷霆战机服务器已启动`);
  console.log(`📍 本地访问: http://localhost:${PORT}`);
});
