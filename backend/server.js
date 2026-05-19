const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const fs = require('fs');
const path = require('path');

const app = express();
app.use(cors());
app.use(express.json());

const server = http.createServer(app);
const io = new Server(server, { cors: { origin: '*' } });

const JWT_SECRET = process.env.JWT_SECRET || 'super-secret-key-change-this-in-prod';
const DB_PATH = path.join(__dirname, 'database.json');

// --- DATABASE PERSISTENCE LAYER ---

let users = [];
let incidents = [];

const loadDatabase = async () => {
  try {
    if (fs.existsSync(DB_PATH)) {
      const data = JSON.parse(fs.readFileSync(DB_PATH, 'utf8'));
      users = data.users || [];
      incidents = data.incidents || [];
      console.log('📂 Database loaded from disk');
    } else {
      console.log('🆕 No database found, initializing...');
      await seedAdmin();
    }
  } catch (err) {
    console.error('❌ Error loading database:', err);
    await seedAdmin();
  }
};

const saveDatabase = () => {
  try {
    const data = JSON.stringify({ users, incidents }, null, 2);
    fs.writeFileSync(DB_PATH, data, 'utf8');
  } catch (err) {
    console.error('❌ Error saving database:', err);
  }
};

const seedAdmin = async () => {
  if (!users.find(u => u.email === 'admin@test.com')) {
    const adminPassword = await bcrypt.hash('password123', 10);
    users.push({
      id: 'admin-id-123',
      name: 'Admin User',
      email: 'admin@test.com',
      password: adminPassword,
      role: 'authority'
    });
    console.log('🚀 Default Admin User seeded');
    saveDatabase();
  }
};

// Load DB on startup
loadDatabase();

// --- HELPERS ---

const generateId = () => Math.random().toString(36).substr(2, 9);

const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) return res.status(401).json({ message: 'No token provided' });

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) return res.status(403).json({ message: 'Token invalid' });
    req.user = user;
    next();
  });
};

const authorizeRole = (role) => {
  return (req, res, next) => {
    if (req.user.role !== role) {
      return res.status(403).json({ message: 'Unauthorized' });
    }
    next();
  };
};

// --- AUTH ENDPOINTS ---

app.post('/api/auth/register', async (req, res) => {
  const { name, email, password } = req.body; // role is ignored if sent
  if (users.find(u => u.email === email)) {
    return res.status(400).json({ message: 'User already exists' });
  }

  const hashedPassword = await bcrypt.hash(password, 10);
  const newUser = { id: generateId(), name, email, password: hashedPassword, role: 'student' };
  users.push(newUser);
  saveDatabase();

  const token = jwt.sign({ id: newUser.id, role: newUser.role, name: newUser.name }, JWT_SECRET);
  res.status(201).json({ token, user: { name: newUser.name, role: newUser.role } });
});

app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;
  const user = users.find(u => u.email === email);

  if (!user || !(await bcrypt.compare(password, user.password))) {
    return res.status(401).json({ message: 'Invalid credentials' });
  }

  const token = jwt.sign({ id: user.id, role: user.role, name: user.name }, JWT_SECRET);
  res.json({ token, user: { name: user.name, role: user.role } });
});

// --- INCIDENT ENDPOINTS ---

app.get('/', (req, res) => {
  res.send('Campus Safety Backend V2.0 (Persistent) Running!');
});

app.get('/api/incidents', authenticateToken, authorizeRole('authority'), (req, res) => {
  res.json(incidents);
});

app.get('/api/my-incidents', authenticateToken, (req, res) => {
  const myIncidents = incidents.filter(inc => inc.reporterId === req.user.id);
  res.json(myIncidents);
});

app.post('/api/incidents', authenticateToken, (req, res) => {
  const { isAnonymous, ...incidentData } = req.body;
  
  const incident = {
    id: generateId(),
    ...incidentData,
    isAnonymous: !!isAnonymous,
    reporterId: req.user.id,
    reporterName: isAnonymous ? 'Anonymous Student' : req.user.name,
    status: 'Pending',
    createdAt: new Date()
  };
  incidents.unshift(incident);
  saveDatabase();

  io.to('authority-room').emit('new-incident', incident);
  res.status(201).json(incident);
});

app.patch('/api/incidents/:id/status', authenticateToken, authorizeRole('authority'), (req, res) => {
  const { id } = req.params;
  const { status } = req.body;
  
  const index = incidents.findIndex(inc => inc.id === id);
  if (index === -1) return res.status(404).json({ message: 'Incident not found' });

  incidents[index].status = status;
  saveDatabase();
  res.json(incidents[index]);
});

app.get('/api/stats', authenticateToken, authorizeRole('authority'), (req, res) => {
  const stats = {
    total: incidents.length,
    pending: incidents.filter(i => i.status === 'Pending').length,
    investigating: incidents.filter(i => i.status === 'Investigating').length,
    resolved: incidents.filter(i => i.status === 'Resolved').length,
    byType: {}
  };
  incidents.forEach(i => {
    stats.byType[i.type] = (stats.byType[i.type] || 0) + 1;
  });
  res.json(stats);
});

// --- SOCKET LOGIC ---

io.on('connection', (socket) => {
  socket.on('join-room', (role) => {
    if (role === 'authority') {
      socket.join('authority-room');
    }
  });
});

const PORT = process.env.PORT || 4000;
server.listen(PORT, () => console.log(`✅ Persistent Backend running on port ${PORT}`));
