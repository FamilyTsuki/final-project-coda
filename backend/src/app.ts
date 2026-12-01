import express from "express";
import cors from "cors";
import authRouter from "./routes/auth.js";
import productRouter from "./routes/product.js";

const app = express();

// Middleware globaux
app.use(cors());
app.use(express.json());

// Routes
app.use("/api/auth", authRouter);
app.use("/api/products", productRouter);



// Gestion des erreurs

export default app;