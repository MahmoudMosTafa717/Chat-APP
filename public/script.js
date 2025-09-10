const socket = io();

const usernameModal = document.getElementById("username-modal");
const usernameInput = document.getElementById("username-input");
const joinBtn = document.getElementById("join-btn");
const chatInput = document.getElementById("chat-input");
const messageInput = document.getElementById("message-input");
const sendBtn = document.getElementById("send-btn");
const messages = document.getElementById("messages");
const typingIndicator = document.getElementById("typing-indicator");
const userCount = document.getElementById("user-count");

let currentUsername = "";
let typingTimer;

joinBtn.addEventListener("click", () => {
  const username = usernameInput.value.trim();
  if (username) {
    currentUsername = username;
    socket.emit("user-join", username);
    usernameModal.style.display = "none";
    chatInput.style.display = "flex";
    messageInput.focus();
  }
});

usernameInput.addEventListener("keypress", (e) => {
  if (e.key === "Enter") {
    joinBtn.click();
  }
});

sendBtn.addEventListener("click", () => {
  sendMessage();
});

messageInput.addEventListener("keypress", (e) => {
  if (e.key === "Enter") {
    sendMessage();
  }
});

function sendMessage() {
  const message = messageInput.value.trim();
  if (message) {
    socket.emit("chat-message", { message });
    messageInput.value = "";
    socket.emit("typing", { isTyping: false });
  }
}

messageInput.addEventListener("input", () => {
  socket.emit("typing", { isTyping: true });

  clearTimeout(typingTimer);

  typingTimer = setTimeout(() => {
    socket.emit("typing", { isTyping: false });
  }, 1000);
});

socket.on("new-message", (data) => {
  addMessage(data);
});

socket.on("user-joined", (username) => {
  addSystemMessage(`${username} joined the chat`);
});

socket.on("user-left", (username) => {
  addSystemMessage(`${username} left the chat`);
});

socket.on("user-typing", (data) => {
  if (data.isTyping) {
    typingIndicator.textContent = `${data.username} is typing...`;
    typingIndicator.style.display = "block";
  } else {
    typingIndicator.style.display = "none";
  }
});

socket.on("user-count", (count) => {
  userCount.textContent = `${count} users online`;
});

function addMessage(data) {
  const messageDiv = document.createElement("div");
  messageDiv.className = "message";

  const isOwnMessage = data.username === currentUsername;
  if (isOwnMessage) {
    messageDiv.classList.add("own-message");
  }

  messageDiv.innerHTML = `
        <div class="message-header">
            <span class="username">${data.username}</span>
            <span class="timestamp">${data.timestamp}</span>
        </div>
        <div class="message-content">${data.message}</div>
    `;

  messages.appendChild(messageDiv);
  messages.scrollTop = messages.scrollHeight;
}

function addSystemMessage(text) {
  const messageDiv = document.createElement("div");
  messageDiv.className = "system-message";
  messageDiv.textContent = text;

  messages.appendChild(messageDiv);
  messages.scrollTop = messages.scrollHeight;
}

socket.on("connect", () => {
  console.log("Connected to server");
});
