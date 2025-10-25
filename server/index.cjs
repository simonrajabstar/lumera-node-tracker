// index.cjs
import express from "express";
import http from "http";
import WebSocket, { WebSocketServer } from "ws";
import cors from "cors";
import bodyParser from "body-parser";
import fetch from "node-fetch";

const app = express();
const server = http.createServer(app);
const wss = new WebSocketServer({ server });

app.use(cors());
app.use(bodyParser.json());

const PORT = 7777;
let nodes = [];

// 📡 API: Get all nodes
app.get("/api/nodes", (req, res) => {
  res.json({ nodes });
});

// ➕ API: Add new node
app.post("/api/nodes", async (req, res) => {
  const { name, rpc } = req.body;
  if (!name || !rpc) return res.json({ ok: false, error: "Missing fields" });

  const id = Date.now().toString();
  const node = { id, name, rpc, status: { state: "checking" } };
  nodes.push(node);
  res.json({ ok: true, id });

  // Notify clients
  broadcast({ event: "node_added", payload: node });

  // Check node status
  checkNode(node);
});

// 🔁 Function to check node status
async function checkNode(node) {
  try {
    const res = await fetch(node.rpc);
    const ok = res.ok;
    node.status = { state: ok ? "online" : "offline" };
  } catch {
    node.status = { state: "offline" };
  }
  broadcast({ event: "node_status", payload: node });
}

// 🔊 Broadcast updates to all WebSocket clients
function broadcast(data) {
  const msg = JSON.stringify(data);
  wss.clients.forEach((client) => {
    if (client.readyState === WebSocket.OPEN) client.send(msg);
  });
}

wss.on("connection", (ws) => {
  console.log("✅ WebSocket connected");
  ws.on("close", () => console.log("❌ WebSocket disconnected"));
});

server.listen(PORT, () => {
  console.log(`✅ Server running on http://localhost:${PORT}`);
});
