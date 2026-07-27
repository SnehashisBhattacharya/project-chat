const { WebSocketServer } = require('ws');
const jwt = require('jsonwebtoken');
const url = require('url');

// Map of userId -> WebSocket connection
const clients = new Map();

function setupWebSocket(server) {
  const wss = new WebSocketServer({ server });

  wss.on('connection', (ws, req) => {
    // Parse token from query string: ws://localhost:5000?token=xxx
    const params = url.parse(req.url, true).query;
    let userId, username;

    try {
      const decoded = jwt.verify(params.token, process.env.JWT_SECRET);
      userId = decoded.id;
      username = decoded.username;
    } catch (err) {
      ws.close(4001, 'Invalid token');
      return;
    }

    // Store connection
    clients.set(userId, ws);
    console.log(`🟢 ${username} connected (${clients.size} online)`);

    // Broadcast updated online users list to everyone
    broadcastOnlineUsers();

    ws.on('message', (data) => {
      try {
        const parsed = JSON.parse(data);

        switch (parsed.type) {
          case 'message': {
            // Forward message to the receiver if they're online
            const receiverWs = clients.get(parsed.receiverId);
            if (receiverWs && receiverWs.readyState === 1) {
              receiverWs.send(JSON.stringify({
                type: 'message',
                message: {
                  _id: parsed._id,
                  sender: userId,
                  receiver: parsed.receiverId,
                  text: parsed.text,
                  createdAt: parsed.createdAt || new Date().toISOString()
                }
              }));
            }
            break;
          }

          case 'typing': {
            // Forward typing indicator to the receiver
            const target = clients.get(parsed.receiverId);
            if (target && target.readyState === 1) {
              target.send(JSON.stringify({
                type: 'typing',
                senderId: userId,
                username: username
              }));
            }
            break;
          }

          case 'stop_typing': {
            const target2 = clients.get(parsed.receiverId);
            if (target2 && target2.readyState === 1) {
              target2.send(JSON.stringify({
                type: 'stop_typing',
                senderId: userId
              }));
            }
            break;
          }
        }
      } catch (err) {
        console.error('WebSocket message error:', err.message);
      }
    });

    ws.on('close', () => {
      clients.delete(userId);
      console.log(`🔴 ${username} disconnected (${clients.size} online)`);
      broadcastOnlineUsers();
    });
  });

  function broadcastOnlineUsers() {
    const onlineUserIds = Array.from(clients.keys());
    const payload = JSON.stringify({ type: 'online_users', users: onlineUserIds });

    for (const [, ws] of clients) {
      if (ws.readyState === 1) {
        ws.send(payload);
      }
    }
  }

  return wss;
}

module.exports = setupWebSocket;
