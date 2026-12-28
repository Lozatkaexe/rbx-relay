import http from "http";
import { WebSocketServer } from "ws";

const PORT = process.env.PORT || 10000;
const server = http.createServer((req, res) => {
  res.writeHead(200, { "Content-Type": "text/plain; charset=utf-8" });
  res.end("ok");
});

const wss = new WebSocketServer({ server });
wss.on("connection", (ws) => {
  ws.on("message", (data, isBinary) => {
    for (const client of wss.clients) {
      if (client.readyState === 1) {
        client.send(data, { binary: isBinary });
      }
    }
  });
});

server.listen(PORT, () => {
  console.log(`RBX relay listening on :${PORT}`);
});
