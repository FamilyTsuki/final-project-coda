import express, { type Request, type Response, type NextFunction } from "express";
import cors from "cors";
import authRouter from "./routes/auth.js";
import productRouter from "./routes/product.js";
import adminRouter from "./routes/admin.js";
import cartRouter from "./routes/cart.js";
import chatRouter from "./routes/chat.js";
import orderRouter from "./routes/order.js";
import cookieParser from "cookie-parser";
import contactRouter from "./routes/contact.js";
import journalRouter from "./routes/journal.js";
import beaconRouter from "./routes/beacon.js";
import inventoryRouter from "./routes/inventory.js";
import eventsRouter from "./routes/events.js";
import shiftNotesRouter from "./routes/shiftNotes.js";
import sulfurRouter from "./routes/sulfur.js";
import { handleStripeWebhook } from "./controllers/order.js";
import voteRouter from "./routes/vote.js";
import { apiLimiter } from "./middlewares/rateLimit.js";


const app = express();

app.set("trust proxy", Number(process.env.TRUST_PROXY_HOPS ?? 1));

// Middleware
app.use(
  cors({
    origin: process.env.FRONT_URL || "http://localhost:5173",
    credentials: true,
  }),
);
app.post(
  "/api/webhooks/stripe",
  express.raw({ type: "application/json" }),
  handleStripeWebhook,
);
app.use(express.json());
app.use(cookieParser());
app.use("/api", apiLimiter);

// Routes
app.use("/api/auth", authRouter);
app.use("/api/products", productRouter);
app.use("/api/admin", adminRouter);
app.use("/api/chat", chatRouter);
app.use("/api/cart", cartRouter);
app.use("/api/orders", orderRouter);
app.use("/api/contact", contactRouter);
app.use("/api/journal", journalRouter);
app.use("/api/logs", beaconRouter);
app.use("/api/inventory", inventoryRouter);
app.use("/api/events", eventsRouter);
app.use("/api/shift-notes", shiftNotesRouter);
app.use("/api/sulfur", sulfurRouter);
app.use("/api/votes", voteRouter)

// Route 404
app.use((_req: Request, res: Response) => {
  res.status(404).json({ error: "Route introuvable" });
});

// Gestion des erreurs 500
app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  console.error(err);
  res.status(500).json({ error: "Erreur interne du serveur" });
});

export default app;
