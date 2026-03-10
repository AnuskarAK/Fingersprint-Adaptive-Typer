import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import { createServer } from 'http';
import { Server } from 'socket.io';

// Routes
import analyticsRoutes from './routes/analyticsRoutes.js';
import authRoutes from './routes/authRoutes.js';
import practiceRoutes from './routes/practiceRoutes.js';
import connectDB from './config/db.js';

// Load env vars
dotenv.config();

// Connect to database
connectDB();

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: process.env.FRONTEND_URL || 'http://localhost:5173',
    methods: ['GET', 'POST']
  }
});

// Middleware
app.use(cors());
app.use(express.json());

// API Routes
app.use('/api/v1/analytics', analyticsRoutes);
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/practice', practiceRoutes);

// Basic Route
app.get('/', (req, res) => {
  res.send('FingerSprint API is running...');
});

// Simple in-memory storage for multiplayer rooms
const rooms = {};

// Helper to generate random paragraphs (or we can use predefined ones)
const sampleTexts = [
  "The quick brown fox jumps over the lazy dog. It is a very famous sentence that contains every letter of the alphabet. Why does the fox jump? Nobody knows.",
  "In the middle of the night, a sudden loud noise woke everyone in the quiet village. Shadows danced along the walls as people scrambled to find out what had happened.",
  "Space exploration is one of the most exciting fields of science. The idea that we could one day establish colonies on Mars or discover life on other planets is truly fascinating.",
  "Programming is the art of giving instructions to a computer. It requires logical thinking, patience, and a lot of debugging. The satisfaction of a working script is unbeatable."
];

// Socket.io integration
io.on('connection', (socket) => {
  console.log(`User connected: ${socket.id}`);
  
  // Create or Join Room
  socket.on('join-room', ({ roomId, username }) => {
    socket.join(roomId);

    if (!rooms[roomId]) {
      rooms[roomId] = {
        id: roomId,
        players: [],
        status: 'waiting',
        text: sampleTexts[Math.floor(Math.random() * sampleTexts.length)],
        startTime: null
      };
    }

    // Check if player already exists (reconnection)
    const existingPlayer = rooms[roomId].players.find(p => p.id === socket.id);
    if (!existingPlayer) {
      rooms[roomId].players.push({
        id: socket.id,
        username: username || `Guest-${Math.floor(Math.random()*1000)}`,
        progress: 0,
        wpm: 0,
        status: 'waiting' // waiting, playing, finished
      });
    }

    io.to(roomId).emit('room-update', rooms[roomId]);
  });

  // Start the race
  socket.on('start-game', (roomId) => {
    if (rooms[roomId]) {
      rooms[roomId].status = 'playing';
      rooms[roomId].startTime = Date.now();
      
      // Update all players
      rooms[roomId].players.forEach(p => p.status = 'playing');
      
      io.to(roomId).emit('game-started', rooms[roomId]);
    }
  });

  // Player progress update
  socket.on('player-progress', ({ roomId, progress, wpm }) => {
    if (rooms[roomId]) {
      const player = rooms[roomId].players.find(p => p.id === socket.id);
      if (player) {
        player.progress = progress;
        player.wpm = wpm;
        
        // Broadcast to everyone ELSE in the room to save bandwidth, 
        // or broadcast to everyone so they have SSOT. Let's broadcast to everyone for simplicity.
        io.to(roomId).emit('progress-update', {
          id: socket.id,
          progress,
          wpm
        });
      }
    }
  });

  // Player finished typing
  socket.on('player-finished', ({ roomId, wpm, accuracy }) => {
    if (rooms[roomId]) {
      const player = rooms[roomId].players.find(p => p.id === socket.id);
      if (player) {
        player.status = 'finished';
        player.finalWpm = wpm;
        player.finalAccuracy = accuracy;
        
        io.to(roomId).emit('player-completed', player);

        // Check if everyone is finished
        const allFinished = rooms[roomId].players.every(p => p.status === 'finished');
        if (allFinished) {
          rooms[roomId].status = 'finished';
          io.to(roomId).emit('game-over', rooms[roomId]);
          // Clean up room after 1 minute
          setTimeout(() => {
            delete rooms[roomId];
          }, 60000);
        }
      }
    }
  });

  socket.on('disconnect', () => {
    console.log(`User disconnected: ${socket.id}`);
    
    // Remove player from any rooms they were in
    for (const roomId in rooms) {
      const room = rooms[roomId];
      const playerIndex = room.players.findIndex(p => p.id === socket.id);
      if (playerIndex !== -1) {
        room.players.splice(playerIndex, 1);
        
        // If room is empty, delete it
        if (room.players.length === 0) {
          delete rooms[roomId];
        } else {
          io.to(roomId).emit('room-update', room);
        }
      }
    }
  });
});

const PORT = process.env.PORT || 5000;

httpServer.listen(PORT, () => {
  console.log(`Server running in ${process.env.NODE_ENV} mode on port ${PORT}`);
});
