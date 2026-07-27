const express = require('express');
const Message = require('../models/Message');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();

// All message routes are protected
router.use(authMiddleware);

// GET /api/messages/:userId — fetch conversation between logged-in user & another user
router.get('/:userId', async (req, res) => {
  try {
    const myId = req.user.id;
    const otherId = req.params.userId;

    const messages = await Message.find({
      $or: [
        { sender: myId, receiver: otherId },
        { sender: otherId, receiver: myId }
      ]
    }).sort({ createdAt: 1 });

    res.json(messages);
  } catch (err) {
    console.error('Get messages error:', err.message);
    res.status(500).json({ message: 'Server error' });
  }
});

// POST /api/messages — send a new message
router.post('/', async (req, res) => {
  try {
    const { receiver, text } = req.body;
    const sender = req.user.id;

    const message = await Message.create({ sender, receiver, text });
    res.status(201).json(message);
  } catch (err) {
    console.error('Send message error:', err.message);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
