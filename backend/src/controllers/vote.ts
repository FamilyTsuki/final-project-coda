import type { Request, Response } from "express";
import { Prisma } from "../../../generated/prisma/client.js";
import { prisma } from "../lib/prisma.js";
import { logAdminAction, logJournal, ADMIN_ACTIONS, LOG_ENTITIES } from "../lib/logger.js";

type dataSubject = {
    id: number,
    createur_id: number | null,
    titre: string,
    description: string | null,
    date_creation: Date,
    date_cloture: Date | null,
    ouvert: boolean,
    colonie__options_vote: {
        id: number,
        libelle: string,
        _count: {colonie__votes : number},
    }[]
    colonie__votes: {
        option_id: number,
    }[]
}

const parseId = (raw: unknown): number | null => {
    const id = Number(raw);
    return Number.isInteger(id) && id > 0 ? id : null; };
function isSujetOuvert(sujet: {ouvert: boolean, date_cloture: Date | null}): boolean {
    return sujet.ouvert && (sujet.date_cloture === null || sujet.date_cloture > new Date());
}
function formatSujet(sujet_data: dataSubject) {
    const totalCountOption = sujet_data.colonie__options_vote.reduce((somme, option) =>
    somme + option._count.colonie__votes, 0);
    const formatOption = sujet_data.colonie__options_vote.map(option => ({
        id: option.id,
        libelle: option.libelle,
        votes: option._count.colonie__votes,
        pourcentage: totalCountOption === 0 ? 0: Math.round((option._count.colonie__votes / totalCountOption) * 100),
    }))
    const idVote = sujet_data.colonie__votes[0]?.option_id ?? null;
    return {
        id: sujet_data.id,
        titre: sujet_data.titre,
        description: sujet_data.description,
        ouvert: isSujetOuvert(sujet_data),
        date_cloture: sujet_data.date_cloture,
        totalVotes: totalCountOption,
        monVote: idVote,
        options: formatOption,
    }

}

export const listSujets  = async (req: Request, res: Response): Promise<void> => {

    const user_id = req.user?.id;

    const sujets = await prisma.colonie__sujets_vote.findMany({
        include:{
            colonie__options_vote: {
                select: {id: true, libelle: true, _count: {select:{ colonie__votes:true}},},
                orderBy: {ordre: "asc"}
            },
            colonie__votes: {
                where: {user_id: user_id ?? 0},
                select: {option_id: true}
            }
        },
        orderBy: [{ ouvert: "desc" }, { date_creation: "desc" }],
    });
    res.json(sujets.map(formatSujet));
};
export const findSujet = async (id: number, userId?: number) => {

    const sujet = await prisma.colonie__sujets_vote.findUnique({
        where: {id},
        include:{
            colonie__options_vote: {
                select: {id: true, libelle: true, _count: {select:{ colonie__votes:true}},},
                orderBy: {ordre: "asc"}
            },
            colonie__votes: {
                where: {user_id: userId ?? 0},
                select: {option_id: true}
            }
        },
    });
    return sujet;
}
export const getSujet    = async (req: Request, res: Response): Promise<void> => {
    const requestId = parseId(req.params.id);
    if(requestId === null){
        res.status(400).json({ message: "ID invalide" });
        return;
    }
    const sujet = await findSujet(requestId, req.user?.id);
    if (!sujet) {
        res.status(404).json({ message: "aucun sujet" });
        return;
    }
    res.json(formatSujet(sujet));
};
export const createSujet = async (req: Request, res: Response): Promise<void> => {
    req.body ??= {};

    if(typeof req.body.titre !== "string" || req.body.titre.trim().length < 3 || req.body.titre.trim().length > 100) {
        res.status(400).json({ message: "titre invalide" });
        return;
    }
    if(req.body.description != null && (typeof req.body.description !== "string" || req.body.description.trim().length > 1000)){
        res.status(400).json({ message: "description invalide, trop de caractère > 1000" });
        return;
    }

    const date = new Date(req.body.date_cloture);
    const actualTime = new Date();

    if(req.body.date_cloture != null && (Number.isNaN(date.getTime()) || date < actualTime)) {
        res.status(400).json({ message: "date invalide" });
        return;
    }

    if (!Array.isArray(req.body.options) || req.body.options.length < 2 || req.body.options.length > 6) {
        res.status(400).json({ message: "il faut entre 2 et 6 options" });
        return;
    }
    const optionsPropres: string[] = req.body.options.map((option: unknown) => (typeof option === "string" ? option.trim() : ""));
    if (optionsPropres.some((option) => option.length === 0 || option.length > 100)) {
        res.status(400).json({ message: "chaque option doit contenir 1 à 100 caractères" });
        return;
    }

    const cles = optionsPropres.map((option) => option.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase());
    if (new Set(cles).size !== optionsPropres.length) {
        res.status(400).json({ message: "deux options sont identiques" });
        return;
    }

    const sujet = await prisma.colonie__sujets_vote.create({
        data: {
            createur_id: req.user!.id,
            titre: req.body.titre.trim(),
            description: req.body.description?.trim() ?? null,
            date_cloture: req.body.date_cloture != null ? date : null,
            colonie__options_vote: {
                create: optionsPropres.map((option, index) => {
                    return {libelle: option, ordre: index + 1}
                }),
            },
        },
    });

    await logAdminAction(req, {
        action: ADMIN_ACTIONS.CREATION,
        entite: LOG_ENTITIES.SUJET_VOTE,
        entiteId: sujet.id,
        details: { titre: sujet.titre },
    });
    await logJournal(`Nouveau vote ouvert à la colonie : « ${sujet.titre} ».`, req.user?.id);


    const nouveauSujet = await findSujet(sujet.id, req.user!.id);
    res.status(201).json(formatSujet(nouveauSujet!));
};

export const castVote = async (req: Request, res: Response): Promise<void> => {
    req.body ??= {};

    const id = parseId(req.params.id);
    const optionId = parseId(req.body.option_id);
    if (id === null || optionId === null) {
        res.status(400).json({ message: "ID de sujet ou d'option invalide" });
        return;
    }

    const userId = req.user!.id;
    const sujet = await findSujet(id, userId);
    if (!sujet) {
        res.status(404).json({ message: "Sujet introuvable" });
        return;
    }

    if (!isSujetOuvert(sujet)) {
        res.status(409).json({ message: "Ce sujet de vote est clos" });
        return;
    }

    const optionAppartient = sujet.colonie__options_vote.some((option) => option.id === optionId);
    if (!optionAppartient) {
        res.status(400).json({ message: "Option invalide pour ce sujet" });
        return;
    }

    try {
        await prisma.colonie__votes.create({
            data: {
                user_id: userId,
                sujet_id: id,
                option_id: optionId,
            },
        });
    } catch (error) {
        if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
            res.status(409).json({ message: "Vous avez déjà voté pour ce sujet" });
            return;
        }
        throw error;
    }

    const sujetAJour = await findSujet(id, userId);
    res.status(201).json(formatSujet(sujetAJour!));
};

export const closeSujet = async (req: Request, res: Response): Promise<void> => {
    const id = parseId(req.params.id);
    if (id === null) {
        res.status(400).json({ message: "ID invalide" });
        return;
    }

    const sujet = await prisma.colonie__sujets_vote.findUnique({ where: { id } });
    if (!sujet) {
        res.status(404).json({ message: "Sujet introuvable" });
        return;
    }

    if (!isSujetOuvert(sujet)) {
        res.status(409).json({ message: "Ce sujet est déjà clos" });
        return;
    }

    await prisma.colonie__sujets_vote.update({
        where: { id },
        data: { ouvert: false },
    });

    await logAdminAction(req, {
        action: ADMIN_ACTIONS.MODIFICATION,
        entite: LOG_ENTITIES.SUJET_VOTE,
        entiteId: id,
        details: { titre: sujet.titre, ouvert: false },
    });
    await logJournal(`Vote clôturé à la colonie : « ${sujet.titre} ».`, req.user?.id);

    const sujetFerme = await findSujet(id, req.user?.id);
    res.status(200).json(formatSujet(sujetFerme!));
};

export const deleteSujet = async (req: Request, res: Response): Promise<void> => {
    const id = parseId(req.params.id);
    if (id === null) {
        res.status(400).json({ message: "ID invalide" });
        return;
    }

    const sujet = await prisma.colonie__sujets_vote.findUnique({ where: { id } });
    if (!sujet) {
        res.status(404).json({ message: "Sujet introuvable" });
        return;
    }

    await prisma.colonie__sujets_vote.delete({ where: { id } });

    await logAdminAction(req, {
        action: ADMIN_ACTIONS.SUPPRESSION,
        entite: LOG_ENTITIES.SUJET_VOTE,
        entiteId: id,
        details: { titre: sujet.titre },
    });
    await logJournal(`Vote supprimé de la colonie : « ${sujet.titre} ».`, req.user?.id);

    res.status(204).send();
};

