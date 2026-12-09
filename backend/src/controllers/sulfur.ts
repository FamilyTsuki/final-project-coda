import type { Request, Response } from "express";
import {getLatestReading, getHistory, triggerSpike} from "../services/sulfur.js"


export async function getCurrentSulfur(req: Request, res: Response) {
    const lastTaux = await getLatestReading();
    if(!lastTaux){
        res.status(404).json({error: "Pas de taux de sulfur"});
        return
    }
    return res.json(lastTaux );
}

export async function getSulfurHistory(req: Request, res: Response) {

    const minutes = Number(req.query.minutes ?? 60)
    if(minutes <= 0 || minutes > 1440 || !Number.isInteger(minutes)) {
        res.status(400).json({error: "Out of range number"});
        return;
    }

    const listHistory = await getHistory(minutes);
    return res.json(listHistory );
}

export async function simulateSpike(req: Request, res: Response) {
    const spike = await triggerSpike();
    return res.status(201).json(spike );
}