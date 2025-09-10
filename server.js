const express = require("express");
const http = require("http");
const socketIo = require("socket.io");
const path = require("path");

const app = express();
const server = http.createServer(app);
const io = socketIo(server);

const PORT = process.env.PORT || 3000;

app.use(express.static(path.join(__dirname, "public")));

const users = {};

io.on("connection", (socket) => {
  console.log("A user connected:", socket.id);

  socket.on("user-join", (username) => {
    users[socket.id] = username;
    socket.broadcast.emit("user-joined", username);
    io.emit("user-count", Object.keys(users).length);
    console.log(`${username} joined the chat`);
  });

  socket.on("chat-message", (data) => {
    if (!users[socket.id]) {
      socket.emit("error", "Please join the chat with a username first");
      return;
    }

    const message = {
      username: users[socket.id],
      message: data.message,
      timestamp: new Date().toLocaleTimeString(),
    };

    io.emit("new-message", message);
    console.log(`${message.username}: ${message.message}`);
  });

  socket.on("typing", (data) => {
    if (users[socket.id]) {
      socket.broadcast.emit("user-typing", {
        username: users[socket.id],
        isTyping: data.isTyping,
      });
    }
  });

  socket.on("disconnect", () => {
    const username = users[socket.id];
    if (username) {
      socket.broadcast.emit("user-left", username);
      console.log(`${username} left the chat`);
      delete users[socket.id];
      // Send updated user count to all clients
      io.emit("user-count", Object.keys(users).length);
    }
  });
});

server.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
