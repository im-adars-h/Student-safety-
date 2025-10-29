const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

const server = http.createServer(app);
const io = new Server(server, { cors: { origin: '*' } });

// Temporary in-memory storage (for demo)
let incidents = [];

app.get('/', (req, res) => {
  res.send('Campus Safety Backend Running!');
});

app.get('/api/incidents', (req, res) => {
  res.json(incidents);
});

app.post('/api/incidents', (req, res) => {
  const incident = { ...req.body, createdAt: new Date() };
  incidents.unshift(incident); // newest first
  io.emit('new-incident', incident); // notify all connected clients
  res.status(201).json(incident);
});

io.on('connection', (socket) => {
  console.log('User connected:', socket.id);
});

const PORT = 4000;
server.listen(PORT, () => console.log(`✅ Backend running on port ${PORT}`));
