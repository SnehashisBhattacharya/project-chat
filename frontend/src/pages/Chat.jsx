import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import ChatWindow from '../components/ChatWindow';
import { getUsers, getMessages } from '../services/api';
import { connectSocket, disconnectSocket, onSocketMessage } from '../services/socket';

export default function Chat() {
  const [users, setUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [messages, setMessages] = useState([]);
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [typingUser, setTypingUser] = useState(null);
  const navigate = useNavigate();

  const currentUser = JSON.parse(localStorage.getItem('user') || 'null');
  const token = localStorage.getItem('token');

  // Redirect if not logged in
  useEffect(() => {
    if (!token || !currentUser) {
      navigate('/login');
    }
  }, []);

  // Connect WebSocket and fetch users
  useEffect(() => {
    if (!token) return;

    connectSocket(token);
    getUsers().then(({ data }) => setUsers(data)).catch(console.error);

    return () => disconnectSocket();
  }, [token]);

  // Listen for WebSocket messages
  useEffect(() => {
    const cleanup = onSocketMessage((data) => {
      switch (data.type) {
        case 'online_users':
          setOnlineUsers(data.users);
          break;

        case 'message':
          // Only add if this message is part of the current conversation
          setMessages((prev) => {
            const isCurrentConvo =
              data.message.sender === selectedUser?._id ||
              data.message.receiver === selectedUser?._id;
            if (isCurrentConvo) return [...prev, data.message];
            return prev;
          });
          break;

        case 'typing':
          if (data.senderId === selectedUser?._id) {
            setTypingUser(data.username);
          }
          break;

        case 'stop_typing':
          if (data.senderId === selectedUser?._id) {
            setTypingUser(null);
          }
          break;
      }
    });

    return cleanup;
  }, [selectedUser]);

  // Fetch messages when selecting a user
  const handleSelectUser = useCallback(async (user) => {
    setSelectedUser(user);
    setTypingUser(null);
    try {
      const { data } = await getMessages(user._id);
      setMessages(data);
    } catch (err) {
      console.error('Failed to load messages:', err);
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    disconnectSocket();
    navigate('/login');
  };

  if (!currentUser) return null;

  return (
    <div className="chat-page">
      <Sidebar
        users={users}
        onlineUsers={onlineUsers}
        selectedUser={selectedUser}
        onSelectUser={handleSelectUser}
        currentUser={currentUser}
        onLogout={handleLogout}
      />
      <ChatWindow
        messages={messages}
        selectedUser={selectedUser}
        currentUser={currentUser}
        typingUser={typingUser}
        onNewMessage={(msg) => setMessages((prev) => [...prev, msg])}
      />
    </div>
  );
}
