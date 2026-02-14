import { createServer } from "http";
import { WebSocketServer } from "ws";

const port = Number(process.env.WS_PORT ?? 8790);

const server = createServer((req, res) => {
  if (req.method === "POST" && req.url === "/broadcast") {
    let body = "";
    req.on("data", (chunk) => {
      body += chunk;
    });
    req.on("end", () => {
      for (const client of wss.clients) {
        if (client.readyState === client.OPEN) {
          client.send(body);
        }
      }
      res.statusCode = 200;
      res.end("ok");
    });
    return;
  }

  if (req.url === "/health") {
    res.statusCode = 200;
    res.end("healthy");
    return;
  }

  res.statusCode = 404;
  res.end("not found");
});

const wss = new WebSocketServer({ server });

wss.on("connection", (socket) => {
  socket.send(
    JSON.stringify({
      id: "evt_ws_connected",
      type: "system",
      message: "Connected to Mission Control live stream",
      timestamp: new Date().toISOString()
    })
  );
});

server.listen(port, () => {
  console.log(`Mission Control WS server running on ws://localhost:${port}`);
});
