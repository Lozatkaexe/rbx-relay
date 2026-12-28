import { WebSocketServer } from "ws";

const port = process.env.PORT || 8080;
const wss = new WebSocketServer({ port });
const rooms = new Map(); // roomCode -> Set<WebSocket>

wss.on("connection", (ws) => {
  let joinedRoom = "";

  ws.on("message", (raw) => {
    let msg;
    try {
      msg = JSON.parse(raw.toString());
    } catch {
      return;
    }

    if (msg.type === "join" && typeof msg.room === "string") {
      const code = msg.room.trim().toUpperCase().slice(0, 16);
      if (!code) return;

      if (joinedRoom && rooms.has(joinedRoom)) {
        rooms.get(joinedRoom).delete(ws);
      }
      joinedRoom = code;
      if (!rooms.has(code)) rooms.set(code, new Set());
      rooms.get(code).add(ws);
    }

    if (!joinedRoom) return;
    const peers = rooms.get(joinedRoom);
    if (!peers) return;

    const payload = JSON.stringify({ ...msg, room: joinedRoom });
    for (const client of peers) {
      if (client !== ws && client.readyState === 1) {
        client.send(payload);
      }
    }
  });

  ws.on("close", () => {
    if (joinedRoom && rooms.has(joinedRoom)) {
      rooms.get(joinedRoom).delete(ws);
      if (rooms.get(joinedRoom).size === 0) rooms.delete(joinedRoom);
    }
  });
});

console.log(`RBX relay listening on :${port}`);
