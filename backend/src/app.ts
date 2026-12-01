import express from "express";
import cors from 'cors';

const app = express();


// Middleware globaux
app.use(cors());
app.use(express.json());

// Routes



// Gestion des erreurs

export default app;