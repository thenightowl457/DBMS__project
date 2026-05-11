// server/src/index.ts
import express from 'express';
import http from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import authRoutes from './routes/auth';
import lotRoutes from './routes/lots';
import reservationRoutes from './routes/reservations';
import entryExitRoutes from './routes/entryExit';
import adminRoutes from './routes/admin';
import sensorRoutes from './routes/sensors';
import vehicleRoutes from './routes/vehicles';

// .env ko load karne ka sabse solid tareeka
const envPath = path.resolve(process.cwd(), '.env');
dotenv.config({ path: envPath });

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE'],
  },
});

app.use(cors());
app.use(express.json());

app.set('io', io);

// Routes
app.use('/auth', authRoutes);
app.use('/lots', lotRoutes);
app.use('/reservations', reservationRoutes);
app.use('/entry-exit', entryExitRoutes);
app.use('/admin', adminRoutes);
app.use('/sensors', sensorRoutes);
app.use('/vehicles', vehicleRoutes);

io.on('connection', (socket) => {
  console.log('A user connected:', socket.id);
  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
  });
});

const PORT = process.env.PORT || 5000;

// Error handling ke saath server start function
function startServer() {
  const s = server.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
    console.log("📂 Env Path:", envPath);
    console.log("🗄️  Database URL loaded:", process.env.DATABASE_URL ? "YES" : "NO");
  });

  s.on('error', (e: any) => {
    if (e.code === 'EADDRINUSE') {
      console.log(`⚠️  Port ${PORT} is busy. Retrying in 2 seconds...`);
      setTimeout(() => {
        s.close();
        startServer();
      }, 2000);
    } else {
      console.error("❌ Server Error:", e);
    }
  });
}

startServer();