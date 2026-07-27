# 💬 ChatApp — Real-Time Chat Application

A lightweight real-time chat application built with **React**, **Node.js**, **MongoDB**, and **native WebSocket**.

## Features

- 🔐 User registration & login (JWT + bcrypt)
- 💬 Real-time one-to-one messaging
- 🟢 Online users list
- ⌨️ Typing indicator
- 🕐 Message timestamps
- 📜 Chat history (MongoDB persistence)
- 📱 Responsive design

## Tech Stack

| Layer     | Technology              |
|-----------|------------------------|
| Frontend  | React (Vite)           |
| Backend   | Node.js + Express      |
| Database  | MongoDB (Mongoose)     |
| Real-time | Native WebSocket (`ws`)|

## Prerequisites

- **Node.js** v18+ installed
- **MongoDB** installed and running locally on port 27017

## Getting Started

You need **3 terminals**:

### Terminal 1 — MongoDB

```bash
mongod
```

> If MongoDB is installed as a service, it may already be running.

### Terminal 2 — Backend

```bash
cd backend
npm install
npm run dev
```

The server starts on `http://localhost:5000`.

### Terminal 3 — Frontend

```bash
cd frontend
npm install
npm run dev
```

The app opens on `http://localhost:5173`.

## Project Structure

```
chat-app/
├── frontend/           # React (Vite) frontend
│   └── src/
│       ├── pages/      # Login, Register, Chat
│       ├── components/ # Sidebar, ChatWindow, MessageBubble, TypingIndicator
│       └── services/   # API client, WebSocket client
├── backend/            # Node.js + Express backend
│   ├── models/         # Mongoose schemas (User, Message)
│   ├── routes/         # Auth & message API routes
│   ├── middleware/      # JWT auth middleware
│   └── websocket/      # WebSocket server
└── README.md
```

## API Endpoints

| Method | Endpoint              | Auth | Description            |
|--------|-----------------------|------|------------------------|
| POST   | /api/auth/register    | No   | Create new account     |
| POST   | /api/auth/login       | No   | Login & get JWT        |
| GET    | /api/users            | Yes  | List all other users   |
| GET    | /api/messages/:userId | Yes  | Get conversation       |
| POST   | /api/messages         | Yes  | Send a message         |

## Environment Variables

The backend uses a `.env` file:

```
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/chatapp
JWT_SECRET=chat_app_super_secret_key_2024
```

## License

MIT
