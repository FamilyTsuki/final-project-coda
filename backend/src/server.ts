import 'dotenv/config';
import http from "node:http";
import app from './app.js';
import { initChatSocket } from './sockets/chat.js';
import { varyProductPrices } from "./controllers/pricevariation.js";

const PORT = process.env.PORT || 5000;

const server = http.createServer(app);
initChatSocket(server);

async function refreshPrices(): Promise<void> {
    try {
        await varyProductPrices();
        console.log("Prix actualisés avec succès.");
    } catch (error) {
        console.error("Impossible d'actualiser les prix :", error);
    }
}

function schedulePriceRefreshAtMidnight(): void {
    const nextMidnight = new Date();
    nextMidnight.setDate(nextMidnight.getDate() + 1);
    nextMidnight.setHours(0, 0, 0, 0);

    setTimeout(async () => {
        await refreshPrices();
        schedulePriceRefreshAtMidnight();
    }, nextMidnight.getTime() - Date.now());
}

async function startServer(): Promise<void> {
    await refreshPrices();
    schedulePriceRefreshAtMidnight();

    server.listen(PORT, () => {
        console.log(`Server open http://localhost:${PORT}`);
    });
}

void startServer();




