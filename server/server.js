const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const http = require('http');
const { Server } = require('socket.io');
const connectDB = require('./config/db');
const Message = require('./models/Message');
const Conversation = require('./models/Conversation');

// Load env vars
dotenv.config();

// Connect to database
connectDB();

const app = express();
const server = http.createServer(app);

// Socket.IO setup
const io = new Server(server, {
    cors: {
        origin: '*',
        methods: ['GET', 'POST'],
    },
});

io.on('connection', (socket) => {
    console.log(`⚡ Socket connected: ${socket.id}`);

    // Setup user personal room for notifications
    socket.on('setup', (userId) => {
        socket.join(`user_${userId}`);
        socket.emit('connected');
        console.log(`👤 User ${userId} joined personal room`);
    });

    // Join a specific conversation room
    socket.on('joinRoom', (conversationId) => {
        socket.join(conversationId);
        socket.data = { ...socket.data, conversationId };
        console.log(`📚 Joined conversation ${conversationId}`);
    });

    // Leave a specific conversation room
    socket.on('leaveRoom', (conversationId) => {
        socket.leave(conversationId);
        console.log(`🚪 Left conversation ${conversationId}`);
    });

    // Handle chat messages
    socket.on('chat:message', async ({ conversationId, message, senderId }) => {
        if (!senderId || !conversationId || !message) return;

        try {
            // Save to DB
            let msg = await Message.create({
                conversationId,
                senderId: senderId,
                text: message.trim(),
            });

            msg = await msg.populate('senderId', 'name role avatar');

            const updatedConv = await Conversation.findByIdAndUpdate(conversationId, {
                lastMessage: message.trim(),
                updatedAt: Date.now()
            }, { new: true }).populate('participants', 'name role avatar');

            // Broadcast to the conversation room
            io.to(conversationId).emit('chat:message', msg);
            
            // Notify participants to update their conversation lists (left sidebar)
            if (updatedConv) {
                updatedConv.participants.forEach(p => {
                    io.to(`user_${p._id}`).emit('conversation:update', updatedConv);
                });
            }
        } catch (error) {
            console.error('Socket message error:', error);
        }
    });

    // Typing indicators
    socket.on('chat:typing', ({ conversationId, userName }) => {
        socket.to(conversationId).emit('chat:typing', { userName });
    });

    socket.on('chat:stopTyping', ({ conversationId }) => {
        socket.to(conversationId).emit('chat:stopTyping');
    });

    socket.on('disconnect', () => {
        console.log(`🔌 Socket disconnected: ${socket.id}`);
    });
});

// Middleware
app.use(cors({ origin: '*' }));
app.use(express.json({ limit: '10mb' }));

// Routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/colleges', require('./routes/collegeRoutes'));
app.use('/api/applications', require('./routes/applicationRoutes'));
app.use('/api/users', require('./routes/userRoutes'));
app.use('/api/counselling', require('./routes/counsellingRoutes'));
app.use('/api/courses', require('./routes/courseRoutes'));
app.use('/api/admin', require('./routes/adminRoutes'));
app.use('/api/chat', require('./routes/chatRoutes'));

// Health check
app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// 404 handler
app.use((req, res) => {
    res.status(404).json({ message: `Route ${req.originalUrl} not found` });
});

// Global error handler
app.use((err, req, res, _next) => {
    console.error(err.stack);
    res.status(500).json({ message: err.message || 'Internal Server Error' });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
    console.log(`🚀 EduVista server running on port ${PORT}`);
    console.log(`💬 Socket.IO ready for real-time chat`);
});
