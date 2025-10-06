import express from "express";
import bodyParser from "body-parser";
import { urlStore } from "./urlStore";
import { WebSocketServer, WebSocket } from "ws";
import { randomBytes } from "crypto";

const app = express();
const PORT = 3000;

app.use(bodyParser.json());

// Utility: random alphanumeric string
function generateCode(length = 5): string {
  return randomBytes(length)
    .toString("base64") // base64 has letters+numbers
    .replace(/[^a-zA-Z0-9]/g, "")
    .substring(0, length);
}

// --- WebSocket Setup ---
const wss = new WebSocketServer({ port: 4000 });
const clients: Map<string, WebSocket> = new Map(); // keyed by clientId

wss.on("connection", (ws, req) => {
  const clientId = req.url?.replace("/", "") || generateCode(6);
  clients.set(clientId, ws);

  console.log(`Client connected: ${clientId}`);

  ws.on("close", () => {
    clients.delete(clientId);
    console.log(`Client disconnected: ${clientId}`);
  });

  ws.on("message", (msg) => {
    try {
      const data = JSON.parse(msg.toString());
      if (data.type === "ack") {
        console.log(`Ack from client ${clientId} for ${data.shortenedURL}`);
      }
    } catch (e) {
      console.error("Invalid WS message", msg.toString());
    }
  });
});

// --- POST /url ---
app.post("/url", async (req, res) => {
  const { url } = req.body;
  if (!url) {
    return res.status(400).json({ error: "Missing url" });
  }

  const code = generateCode();
  await urlStore.set(code, url);
  const shortenedURL = `http://localhost:${PORT}/${code}`;

  // Instead of sending via HTTP response, we push via WS
  // (For demo: assume client connected with id "client1")
  const ws = clients.get("client1");
  if (ws && ws.readyState === WebSocket.OPEN) {
    let delivered = false;

    function trySend() {
      if (!delivered) {
        ws!.send(JSON.stringify({ shortenedURL }));

        // Wait for ack
        setTimeout(() => {
          if (!delivered) {
            console.log("Retrying delivery...");
            trySend();
          }
        }, 2000);
      }
    }

    trySend();

    ws.on("message", (msg) => {
      try {
        const data = JSON.parse(msg.toString());
        if (data.type === "ack" && data.shortenedURL === shortenedURL) {
          delivered = true;
          console.log("Delivery confirmed by client.");
        }
      } catch {}
    });
  }

  // Respond immediately just to confirm request received
  res.json({ status: "Processing, will deliver via WebSocket." });
});

// --- GET /:code ---
app.get("/:code", async (req, res) => {
  const { code } = req.params;
  const url = await urlStore.get(code);
  if (!url) {
    return res.status(404).json({ error: "Not found" });
  }
  res.json({ url });
});

app.listen(PORT, () => {
  console.log(`HTTP server running at http://localhost:${PORT}`);
  console.log(`WebSocket server running at ws://localhost:4000`);
});
