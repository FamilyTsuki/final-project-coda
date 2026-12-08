import { prisma } from "../lib/prisma.js";

const BASELINE = 30;
const MAX_STEP = 3;
const PULL = 0.02;
const SPIKE_MIN = 85;
const SPIKE_MAX = 95;

const TICK_MS = 5000;
const PURGE_EVERY_MS = 10 * 60 * 1000;
const RETENTION_MS= 24 * 60 * 60 * 1000;
const SPIKE_PROBABILITY = 1/120;

let timer: NodeJS.Timeout | null = null;
let busy = false;
let lastPurge = 0;


let lastTaux: number | null = null;



export type SulfurReading = { taux: number; date: Date };

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
const round1 = (value: number) => Math.round(value * 10) / 10;

export function nextTaux(previous: number): number {
    const noise = (Math.random() * 2 - 1) * MAX_STEP;
    const pull = (BASELINE - previous) * PULL;
    return round1(clamp(previous + noise + pull, 0, 100));
}

function toReading(row: { taux: number; date_releve: Date }): SulfurReading {
    return {taux: row.taux, date: row.date_releve}
}

async function saveReading(newTaux: number): Promise<SulfurReading> {
    const ligne = await prisma.colonie__releves_soufre.create({
        data: {taux: newTaux}
    })

    return toReading(ligne);
}

async function currentTaux(): Promise<number>{
    if (lastTaux === null) {
        const bddTaux = await getLatestReading();
        return bddTaux?.taux ?? BASELINE;
    }
    return lastTaux;
}

async function tick(){
    if(!busy){
        busy = true;
        try {
            if(Math.random() < SPIKE_PROBABILITY){
                await triggerSpike();
            } else {
                await generateReading();
            }
            if(Date.now() - lastPurge > PURGE_EVERY_MS){
                lastPurge = Date.now();
                await purgeOldReadings();
            }

        } catch(err){
            console.error(`[sulfur]${err}`);
        } finally {
            busy = false;
        }
    }

}

export async function getLatestReading(): Promise<SulfurReading | null> {
    const lastRead = await prisma.colonie__releves_soufre.findFirst({
        orderBy: {date_releve: "desc"}
    });

    if(!lastRead) {
        return null;
    }

    return {taux: lastRead.taux, date: lastRead.date_releve};

}

export async function getHistory(minutes: number): Promise<SulfurReading[]>{

    const limitTime = new Date(Date.now() - minutes * 60 * 1000);
    const history = await prisma.colonie__releves_soufre.findMany({
        where: { date_releve: { gte: limitTime}},
        orderBy: {date_releve: "asc"}
    });

    const historyList = history.map(toReading);
    return historyList;
}

export async function generateReading(): Promise<SulfurReading> {
    const taux = await currentTaux();
    const newTaux = nextTaux(taux);
    const savedTaux = await saveReading(newTaux);
    lastTaux = newTaux;
    return savedTaux;
}

export async function triggerSpike(): Promise<SulfurReading> {

    const randTaux = round1(SPIKE_MIN + Math.random() * (SPIKE_MAX - SPIKE_MIN));
    const savedTaux = await saveReading(randTaux);
    lastTaux = randTaux;
    return savedTaux;
}

export async function purgeOldReadings(){
    const limitTime = new Date(Date.now() - RETENTION_MS);
    const {count} = await prisma.colonie__releves_soufre.deleteMany({
        where: { date_releve: { lt: limitTime } },
    });
    return count;
}

export function startSulfurSimulation(){
    if(timer !== null) return;
    void tick()
    timer = setInterval(tick, TICK_MS);
}

export function stopSulfurSimulation(){
    if(timer !== null) {
        clearInterval(timer);
    };
    timer = null;
}



