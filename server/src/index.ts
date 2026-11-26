import express from 'express';
import http from 'http';
import cors from 'cors';
import path from 'path';
import fs from 'fs';
import { Server as SocketIOServer } from 'socket.io';
import { config } from './config.js';
import { errorHandler } from './middlewares/errorHandler.js';
import { setSocketIO } from './services/notificationService.js';

// Route imports
import authRoutes from './routes/auth.js';
import userRoutes from './routes/users.js';
import skillRoutes from './routes/skills.js';
import matchRoutes from './routes/match.js';
import requestRoutes from './routes/requests.js';
import messageRoutes from './routes/messages.js';
import sessionRoutes from './routes/sessions.js';
import reviewRoutes from './routes/reviews.js';
import notificationRoutes from './routes/notifications.js';
import adminRoutes from './routes/admin.js';

const app = express();
const server = http.createServer(app);
const uploadsDir = path.resolve(
  process.env.UPLOADS_DIR || path.resolve(process.cwd(), 'uploads')
);

// Initialize Socket.io
const io = new SocketIOServer(server, {
  cors: {
    origin: config.clientUrl,
    methods: ['GET', 'POST'],
  },
});
setSocketIO(io);

io.on('connection', (socket) => {
  // Join user room for targeted notifications & direct messaging
  socket.on('join_user', (userId: string) => {
    if (userId) {
      socket.join(`user:${userId}`);
    }
  });

  socket.on('leave_user', (userId: string) => {
    if (userId) {
      socket.leave(`user:${userId}`);
    }
  });
});

// Middleware
app.use(cors({ origin: config.clientUrl, credentials: true }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Static file serving for user avatar uploads
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}
app.use('/uploads', express.static(uploadsDir));

// API health check
app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'Skill Swap API',
    timestamp: new Date().toISOString(),
  });
});

// Mount API routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/skills', skillRoutes);
app.use('/api/match', matchRoutes);
app.use('/api/requests', requestRoutes);
app.use('/api/messages', messageRoutes);
app.use('/api/sessions', sessionRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/admin', adminRoutes);

// Static frontend serving in production
const clientDistPath = path.resolve(process.cwd(), 'client', 'dist');
if (fs.existsSync(clientDistPath)) {
  app.use(express.static(clientDistPath));
  app.use((_req, res) => {
    res.sendFile(path.join(clientDistPath, 'index.html'));
  });
}

// Global error handler
app.use(errorHandler);

// Start server
server.listen(config.port, () => {
  console.log(`[Skill Swap Server] running on http://localhost:${config.port}`);
});

export { app, server, io };
