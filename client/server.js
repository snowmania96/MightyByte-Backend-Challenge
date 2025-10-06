const WebSocket = require("ws");

// Connect to WebSocket server (match the clientId from backend, e.g. "client1")
const ws = new WebSocket("ws://localhost:4000/client1");

ws.on("open", () => {
  console.log("Connected to WebSocket server");
});

ws.on("message", (msg) => {
  try {
    const data = JSON.parse(msg.toString());
    console.log("Received from server:", data);

    if (data.shortenedURL) {
      // Send acknowledgement back
      ws.send(
        JSON.stringify({
          type: "ack",
          shortenedURL: data.shortenedURL,
        })
      );
      console.log("Sent ack for:", data.shortenedURL);
    }
  } catch (err) {
    console.error("Invalid message from server:", msg.toString());
  }
});

ws.on("close", () => {
  console.log("Disconnected from WebSocket server");
});

ws.on("error", (err) => {
  console.error("WebSocket error:", err);
});
