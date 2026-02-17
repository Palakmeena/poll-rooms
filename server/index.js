// ============================================
// index.js — Main Server Entry Point
// ============================================
require('./database');

const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cookieParser = require('cookie-parser');
const path = require('path');

// --- Create the Express app ---
const app = express();

// --- Create an HTTP server from the Express app ---
// (Socket.IO needs this — it can't use Express alone)
const httpServer = http.createServer(app);

// --- Attach Socket.IO to the HTTP server ---
const io = new Server(httpServer, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST']
  }
});

// --- Middleware ---
// These lines teach Express how to read incoming data

// Reads JSON data sent from the frontend
app.use(express.json());

// Reads URL-encoded form data
app.use(express.urlencoded({ extended: true }));

// Reads cookies from incoming requests
app.use(cookieParser());

// Serves your frontend HTML/CSS/JS files
app.use(express.static(path.join(__dirname, '../client')));

// --- Import and use your routes ---
// We pass the io object so routes can emit real-time events
const routes = require('./routes');

// Make io available to routes via app.set
// routes.js can access it with req.app.get('io')
app.set('io', io);
app.use('/api', routes);
// --- Socket.IO real-time logic ---
// When a user connects to the server via WebSocket:
io.on('connection', (socket) => {
  console.log('A user connected:', socket.id);

  // User joins a specific poll room
  // The frontend will send the pollId to join
  socket.on('join-poll', (pollId) => {
    socket.join(pollId);
    console.log(`Socket ${socket.id} joined poll room: ${pollId}`);
  });

  // When a user disconnects
  socket.on('disconnect', () => {
    console.log('A user disconnected:', socket.id);
  });
});

// --- Export io so routes.js can use it to emit events ---
module.exports = { io };

// --- Start the server ---
// const PORT = 3000;
const PORT = process.env.PORT || 3000;


httpServer.listen(PORT, () => {
  console.log(`✅ Server is running at http://localhost:${PORT}`);
});