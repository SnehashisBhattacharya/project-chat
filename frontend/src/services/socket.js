let ws = null;
let messageHandlers = [];

export function connectSocket(token) {
  if (ws && ws.readyState === WebSocket.OPEN) return;

  const wsBase = import.meta.env.VITE_WS_URL || 'ws://localhost:5000';
  ws = new WebSocket(`${wsBase}?token=${token}`);

  ws.onopen = () => console.log('🟢 WebSocket connected');

  ws.onmessage = (event) => {
    const data = JSON.parse(event.data);
    messageHandlers.forEach((handler) => handler(data));
  };

  ws.onclose = () => console.log('🔴 WebSocket disconnected');
  ws.onerror = (err) => console.error('WebSocket error:', err);
}

export function disconnectSocket() {
  if (ws) {
    ws.close();
    ws = null;
  }
}

export function sendWsMessage(data) {
  if (ws && ws.readyState === WebSocket.OPEN) {
    ws.send(JSON.stringify(data));
  }
}

export function onSocketMessage(handler) {
  messageHandlers.push(handler);
  // Return cleanup function
  return () => {
    messageHandlers = messageHandlers.filter((h) => h !== handler);
  };
}
