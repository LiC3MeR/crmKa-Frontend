import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';

const app = express();
app.use(cors());

const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: "http://192.168.1.41:8000",
    methods: ["GET", "POST"]
  }
});

// Store active users and their cursors
const users = new Map();
const flowState = {
  nodes: [],
  edges: []
};

io.on('connection', (socket) => {
  console.log('User connected:', socket.id);

  // Generate random color for user cursor
  const userColor = `hsl(${Math.random() * 360}, 70%, 60%)`;
  
  // Get user number before adding
  const userNumber = users.size + 1;
  
  users.set(socket.id, {
    id: socket.id,
    color: userColor,
    cursor: { x: 0, y: 0 },
    name: `User ${userNumber}`
  });

  console.log(`Total users online: ${users.size}`);

  // Send current state to new user
  socket.emit('init', {
    userId: socket.id,
    users: Array.from(users.values()),
    flowState
  });

  console.log(`Sent init to ${socket.id}, users list:`, Array.from(users.values()).map(u => u.name));

  // Broadcast new user to others
  const newUser = users.get(socket.id);
  console.log(`Broadcasting user-joined for ${newUser.name} to other clients`);
  socket.broadcast.emit('user-joined', newUser);

  // Handle cursor movement
  socket.on('cursor-move', (position) => {
    const user = users.get(socket.id);
    if (user) {
      user.cursor = position;
      socket.broadcast.emit('cursor-update', {
        userId: socket.id,
        cursor: position
      });
    }
  });

  // Handle node updates with timestamp
  socket.on('nodes-change', (data) => {
    const nodes = data.nodes || data;
    const timestamp = Date.now();
    
    flowState.nodes = nodes;
    flowState.lastNodeUpdate = timestamp;
    
    socket.broadcast.emit('nodes-update', {
      nodes,
      timestamp,
      userId: socket.id
    });
  });

  // Handle edge updates
  socket.on('edges-change', (edges) => {
    const timestamp = Date.now();
    flowState.edges = edges;
    
    socket.broadcast.emit('edges-update', {
      edges,
      timestamp,
      userId: socket.id
    });
  });

  // Handle disconnection
  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
    users.delete(socket.id);
    io.emit('user-left', socket.id);
  });
});

const PORT = 8001;
httpServer.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

