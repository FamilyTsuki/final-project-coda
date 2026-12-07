import { Router } from "express";
import { getJournal, getJournalStats } from "../controllers/journal.js";

const router = Router();

router.get("/", getJournal);
router.get("/stats", getJournalStats);


export default router;
