import http from "node:http";
import express from "express";
import cors from "cors";
import { Server } from "socket.io";
import { assertSupabaseConfig, config } from "./config.js";
import { router } from "./routes/index.js";
import { registerSocketHandlers } from "./socket/index.js";

assertSupabaseConfig();

const app = express();
app.use(
  cors({
    origin: config.webOrigin,
    credentials: true,
  }),
);
app.use(express.json({ limit: "1mb" }));
app.use(router);

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: config.webOrigin,
    methods: ["GET", "POST"],
  },
});

registerSocketHandlers(io);

server.listen(config.port, () => {
  console.log(`Campus Connect API listening on :${config.port}`);
  console.log(`CORS origin: ${config.webOrigin}`);
});
