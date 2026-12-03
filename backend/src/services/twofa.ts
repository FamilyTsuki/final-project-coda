import bcrypt from 'bcryptjs';
import { randomInt } from 'node:crypto';
import { prisma } from "../lib/prisma.js";

const TIME_LIMIT = 600000;
const LIMIT_TRY = 3;

type CodeStatus = "valid" | "invalid" | "expired" | "tooManyRequest";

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

export async function createCode(userId: number){
    const rawCode = generator2faCode();
    const hashCode = hashedCode(rawCode);

    await prisma.comptes__code_2fa.updateMany({
        where: {user_id: userId, utilise: false},
        data: {utilise: true}
    })

    await prisma.comptes__code_2fa.create({
        data: { user_id: userId, code: await hashCode },
    });

    return rawCode;
}

export async function verifyCode(userId: number, seizeCode: string){
    const ligne = await prisma.comptes__code_2fa.findFirst({
        where: { user_id: userId, utilise: false },
        orderBy: { date_envoie: "desc" }, // le plus récent
    });
    if(!ligne){
        return "invalid";
    }

    if(ligne.tentatives >= LIMIT_TRY){
        return "tooManyRequest";
    }

    if(isCodeExpired(ligne.date_envoie)){
        return "expired";
    }

    const  isMatch = await bcrypt.compare(seizeCode, ligne.code);

    if(!isMatch){
        await prisma.comptes__code_2fa.update({
            where: { id: ligne.id},
            data: { tentatives: ligne.tentatives + 1}
        });
        return "invalid";
    }

    await prisma.comptes__code_2fa.update({
        where: { id: ligne.id},
        data: { utilise: true}
    });
    return "valid";

}


//const testCode = generator2faCode();
//console.log(testCode);
//console.log(await hashCode(testCode.code));