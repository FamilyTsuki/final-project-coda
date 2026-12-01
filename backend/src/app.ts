import express from "express";
import cors from "cors";
import authRouter from "./routes/auth.js";
import productRouter from "./routes/product.js";
import cookieParser from "cookie-parser";

const app = express();

app.use(cors({
  origin: process.env.FRONT_URL || "http://localhost:5173",
  credentials: true,
}));
app.use(express.json());
app.use(cookieParser());

// Routes
app.use("/api/auth", authRouter);
app.use("/api/products", productRouter);



// Gestion des erreurs

export default app;