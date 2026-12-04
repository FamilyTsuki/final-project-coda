import bcrypt from 'bcryptjs';
import { randomInt } from 'node:crypto';
import { prisma } from "../lib/prisma.js";

const TIME_LIMIT = 600000;
const LIMIT_TRY = 3;
const RESEND_COULDOWN = 60 * 1000;

export type CodeStatus = "valid" | "invalid" | "expired" | "tooManyRequest";
export type CreateCodeResult =
    | { status: "ok"; code: string }
    | { status: "tooSoon"; retryAfterSec: number };

function generator2faCode(){
    let code = "";
    for(let i = 0; i < 6; i++){
        code += randomInt(10);
    }

    return code;
}

async function hashedCode(code: string): Promise<string>{
    if(!code){
        throw new Error(`code doesn't exist`);
    }
    return await bcrypt.hash(code, 12);
}

function isCodeExpired(dateEnvoie: Date): boolean {
    return Date.now() - dateEnvoie.getTime() > TIME_LIMIT;
}

export async function createCode(userId: number):Promise<CreateCodeResult> {

    const last = await prisma.comptes__code_2fa.findFirst({
        where: { user_id: userId, utilise: false },
        orderBy: { date_envoie: "desc" },
    });

    if (last) {
        const elapsed = Date.now() - last.date_envoie.getTime();
        if (elapsed < RESEND_COULDOWN) {
            return {
                status: "tooSoon",
                retryAfterSec: Math.ceil((RESEND_COULDOWN - elapsed) / 1000),
            };
        }
    }


    const rawCode = generator2faCode();
    const hashCode = await hashedCode(rawCode);

    await prisma.$transaction([
            prisma.comptes__code_2fa.updateMany({
                where: {user_id: userId, utilise: false},
                data: {utilise: true}
            }),
            prisma.comptes__code_2fa.create({
                data: { user_id: userId, code: hashCode,date_envoie: new Date() },
            }),
        ]);



    return { status: "ok", code: rawCode };
}

export async function cancelPendingCodes(userId: number): Promise<void> {
    await prisma.comptes__code_2fa.updateMany({
        where: { user_id: userId, utilise: false },
        data: { utilise: true },
    });
}

export async function verifyCode(userId: number, seizeCode: string): Promise<CodeStatus> {
    const ligne = await prisma.comptes__code_2fa.findFirst({
        where: { user_id: userId, utilise: false },
        orderBy: { date_envoie: "desc" }, // le plus récent
    });

    if (!/^\d{6}$/.test(seizeCode)) {
        return "invalid";
    }

    if(!ligne){
        return "invalid";
    }

    if(ligne.tentatives >= LIMIT_TRY){
        return "tooManyRequest";
    }

    if(isCodeExpired(ligne.date_envoie)){
        return "expired";
    }

    const claim = await prisma.comptes__code_2fa.updateMany({
        where: { id: ligne.id, utilise: false, tentatives: { lt: LIMIT_TRY } },
        data: { tentatives: { increment: 1 } },
    });

    if (claim.count === 0) return "tooManyRequest";

    const  isMatch = await bcrypt.compare(seizeCode, ligne.code);

    if(!isMatch){
        return "invalid";
    }

    const done = await prisma.comptes__code_2fa.updateMany({
        where: { id: ligne.id, utilise: false },
        data: { utilise: true },
    });
    return done.count === 1 ? "valid" : "invalid";

}


//const testCode = generator2faCode();
//console.log(testCode);
//console.log(await hashCode(testCode.code));