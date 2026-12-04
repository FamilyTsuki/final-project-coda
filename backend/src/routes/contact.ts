import { Router } from "express";
import { sendContact } from "../controllers/contact.js";

const router = Router();

router.post("/", sendContact);   // publique : tout le monde peut écrire

export default router;