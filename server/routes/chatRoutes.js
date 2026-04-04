const express = require('express');
const router = express.Router();
const {
    getConversations,
    createConversation,
    getMessages,
    sendMessage
} = require('../controllers/chatController');
const { protect } = require('../middleware/authMiddleware');

router.route('/conversations')
    .get(protect, getConversations)
    .post(protect, createConversation);

router.route('/messages/:conversationId')
    .get(protect, getMessages);

router.route('/messages')
    .post(protect, sendMessage);

module.exports = router;
