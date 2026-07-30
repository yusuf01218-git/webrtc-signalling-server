const { WebSocketServer } = require('ws');
const port = process.env.PORT || 3000;
const wss = new WebSocketServer({ port });

const rooms = {};

wss.on('connection', (ws) => {
  ws.on('message', (message) => {
    try {
      const data = JSON.parse(message);
      const { room } = data;
      if (!room) return;

      if (!rooms[room]) rooms[room] = new Set();
      rooms[room].add(ws);

      rooms[room].forEach((client) => {
        if (client !== ws && client.readyState === 1) {
          client.send(JSON.stringify(data));
        }
      });
    } catch (e) {
      console.error("Error handling message:", e);
    }
  });

  ws.on('close', () => {
    for (const room in rooms) {
      rooms[room].delete(ws);
      if (rooms[room].size === 0) delete rooms[room];
    }
  });
});

console.log(`WebSocket server running on port ${port}`);
