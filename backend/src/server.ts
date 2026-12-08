import 'dotenv/config';
import http from "node:http";
import app from './app.js';
import { initChatSocket } from './sockets/chat.js';
import { startSulfurSimulation } from "./services/sulfur.js";

const PORT = process.env.PORT || 5000;

const server = http.createServer(app);
initChatSocket(server);

async function startServer(): Promise<void> {
    server.listen(PORT, () => {
        console.log(`Server open http://localhost:${PORT}`);
        startSulfurSimulation();
    });
}

void startServer();




