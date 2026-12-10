import { rateLimit } from "express-rate-limit";

const ONE_MINUTE_MS = 60 * 1000;

function createLimiter(windowMs: number, limit: number, error: string) {
    return rateLimit({
        windowMs,
        limit,
        standardHeaders: "draft-8",
        legacyHeaders: false,
        message: { error },
    });
}

export const apiLimiter = createLimiter(
    ONE_MINUTE_MS,
    300,
    "Trop de requêtes. Réessayez dans une minute.",
);

export const authLimiter = createLimiter(
    15 * ONE_MINUTE_MS,
    20,
    "Trop de tentatives d'authentification. Réessayez dans 15 minutes.",
);

export const contactLimiter = createLimiter(
    60 * ONE_MINUTE_MS,
    5,
    "Trop de messages envoyés. Réessayez dans une heure.",
);
