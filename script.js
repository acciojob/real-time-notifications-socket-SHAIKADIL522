const statusDiv = document.getElementById("status");
const messageInput = document.getElementById("message-input");
const sendButton = document.getElementById("send-button");
const disconnectButton = document.getElementById("disconnect-button");
const notificationsDiv = document.getElementById("notifications");
const wsUrl = "wss://socketsbay.com/wss/v2/1/demo/";
let socket;
let reconnectTimer = null;

const displayNotification = (message) => {
  const div = document.createElement("div");
  div.className = "notification";
  div.textContent = message; // textContent: no XSS
  notificationsDiv.appendChild(div);
};

const setUI = (connected) => {
  messageInput.disabled = !connected;
  sendButton.disabled = !connected;
  disconnectButton.disabled = !connected;
};

const connectWebSocket = () => {
  clearTimeout(reconnectTimer);
  statusDiv.textContent = "Connecting...";
  setUI(false);

  socket = new WebSocket(wsUrl);

  socket.onopen = () => {
    statusDiv.textContent = "Connected";
    setUI(true);
  };

  socket.onmessage = (event) => {
    displayNotification(event.data);
  };

  socket.onclose = () => {
    statusDiv.textContent = "Disconnected. Reconnecting in 10 seconds...";
    setUI(false);
    clearTimeout(reconnectTimer);
    reconnectTimer = setTimeout(connectWebSocket, 10000);
  };

  socket.onerror = () => {
    socket.close(); // triggers onclose → reconnect path
  };
};

sendButton.addEventListener("click", () => {
  const msg = messageInput.value.trim();
  if (!msg || !socket || socket.readyState !== WebSocket.OPEN) return;
  socket.send(msg);
  messageInput.value = "";
});

disconnectButton.addEventListener("click", () => {
  if (socket) socket.close(); // onclose handles UI + 10s reconnect
});

connectWebSocket();