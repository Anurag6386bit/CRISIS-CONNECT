require('dotenv').config();
const express = require('express');
const http = require('http');
const cors = require('cors');
const path = require('path');
const { Server } = require('socket.io');

const connectDB = require('./config/db');

const authRoutes = require('./routes/authRoutes');
const sosRoutes = require('./routes/sosRoutes');
const shelterRoutes = require('./routes/shelterRoutes');
const crisisUpdateRoutes = require('./routes/crisisUpdateRoutes');
const incidentRoutes = require('./routes/incidentRoutes');
const resourceNeedRoutes = require('./routes/resourceNeedRoutes');
const volunteerRoutes = require('./routes/volunteerRoutes');
const taskRoutes = require('./routes/taskRoutes');
const emergencyContactRoutes = require('./routes/emergencyContactRoutes');
const donationRoutes = require('./routes/donationRoutes');

connectDB();

const app = express();
const server = http.createServer(app);

const allowedOrigins = (process.env.CLIENT_URL || '').split(',');

const io = new Server(server, {
  cors: { origin: allowedOrigins, credentials: true },
});

// controllers reach the socket instance via req.app.get('io')
app.set('io', io);

app.use(cors({ origin: allowedOrigins, credentials: true }));
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.use('/api/auth', authRoutes);
app.use('/api/sos', sosRoutes);
app.use('/api/shelters', shelterRoutes);
app.use('/api/crisis-updates', crisisUpdateRoutes);
app.use('/api/incidents', incidentRoutes);
app.use('/api/resource-needs', resourceNeedRoutes);
app.use('/api/volunteers', volunteerRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/emergency-contacts', emergencyContactRoutes);
app.use('/api/donations', donationRoutes);

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

// admins join a dedicated room so dispatch/incident/resource events
// only reach the dashboard, not every connected public user
io.on('connection', (socket) => {
  socket.on('join-admin-room', () => {
    socket.join('admin-room');
  });

  socket.on('disconnect', () => {
    // nothing to clean up manually - socket.io handles room membership on disconnect
  });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => console.log(`Server running on port ${PORT}`));