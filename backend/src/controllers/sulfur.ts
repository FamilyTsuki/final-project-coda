import type { Request, Response } from "express";
import {getLatestReading, getHistory, triggerSpike} from "../services/sulfur.js"


async function getCurrentSulfur(req: Request, res: Response) {
    const lastTaux = await getLatestReading();
    if(!lastTaux){
        res.status(404).json({error: "Pas de taux de sulfur"});
        return
    }
    return res.json({ lastTaux });
}

async function getSulfurHistory(req: Request, res: Response, minutes: number = 60) {

    if(minutes <= 0 || minutes > 1440) {
        res.status(404).json({error: "Out of range number"});
    }

    const listHistory = await getHistory(minutes);
    return res.json({ listHistory });
}

async function simulateSpike(req: Request, res: Response) {
    const spike = triggerSpike();
    return res.status(200).json({ spike });
}