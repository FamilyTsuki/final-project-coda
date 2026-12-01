import express from "express";
import cors from "cors";
import authRouter from "./routes/auth.js";
import cors from 'cors';

const app = express();

// Middleware globaux
app.use(cors());
app.use(express.json());

// Routes
app.use("/api/auth", authRouter);



// Gestion des erreurs

export default app;