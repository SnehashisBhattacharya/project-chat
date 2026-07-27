import { useState, useEffect, useRef } from 'react';
import MessageBubble from './MessageBubble';
import TypingIndicator from './TypingIndicator';
import { sendWsMessage } from '../services/socket';
import { sendMessage } from '../services/api';

export default function ChatWindow({ messages, selectedUser, currentUser, typingUser, onNewMessage }) {
  const [text, setText] = useState('');
  const messagesEndRef = useRef(null);
  const typingTimeoutRef = useRef(null);

  // Auto-scroll to latest message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, typingUser]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!text.trim() || !selectedUser) return;

    const msgText = text.trim();
    setText('');

    // Stop typing
    sendWsMessage({ type: 'stop_typing', receiverId: selectedUser._id });

    try {
      // Save to DB via REST API
      const { data } = await sendMessage({ receiver: selectedUser._id, text: msgText });

      // Add sent message to local state immediately
      onNewMessage(data);

      // Notify the receiver via WebSocket
      sendWsMessage({
        type: 'message',
        receiverId: selectedUser._id,
        text: data.text,
        _id: data._id,
        createdAt: data.createdAt
      });
    } catch (err) {
      console.error('Failed to send message:', err);
    }
  };

  const handleTyping = (e) => {
    setText(e.target.value);

    if (!selectedUser) return;

    // Send typing indicator
    sendWsMessage({ type: 'typing', receiverId: selectedUser._id });

    // Clear previous timeout and set new one to stop typing after 1.5s
    clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(() => {
      sendWsMessage({ type: 'stop_typing', receiverId: selectedUser._id });
    }, 1500);
  };

  if (!selectedUser) {
    return (
      <div className="chat-window empty-chat">
        <div className="empty-state">
          <div className="empty-icon">💬</div>
          <h2>Select a conversation</h2>
          <p>Choose a contact from the sidebar to start chatting</p>
        </div>
      </div>
    );
  }

  return (
    <div className="chat-window">
      <div className="chat-header">
        <div className="chat-header-user">
          <div className="header-avatar">{selectedUser.username[0].toUpperCase()}</div>
          <div>
            <h3>{selectedUser.username}</h3>
          </div>
        </div>
      </div>

      <div className="messages-container">
        {messages.length === 0 && (
          <div className="no-messages">
            <p>No messages yet. Say hello! 👋</p>
          </div>
        )}
        {messages.map((msg) => (
          <MessageBubble
            key={msg._id}
            message={msg}
            isOwn={msg.sender === currentUser.id}
          />
        ))}
        <TypingIndicator username={typingUser} />
        <div ref={messagesEndRef} />
      </div>

      <form className="message-input-form" onSubmit={handleSend}>
        <input
          type="text"
          placeholder="Type a message..."
          value={text}
          onChange={handleTyping}
          autoFocus
        />
        <button type="submit" disabled={!text.trim()}>
          Send
        </button>
      </form>
    </div>
  );
}
