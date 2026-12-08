import type { Server as HttpServer } from "node:http";
import { Server } from "socket.io";
import jwt from "jsonwebtoken";
import { prisma } from "../lib/prisma.js";
import { hasPermission } from "../config/permissions.js";
import type { AuthUser } from "../middlewares/auth.js";
import { SECURITY_INCIDENTS, type SecurityIncident } from "../lib/logger.js";

//lecture cookie depuis header
function extractCookieToken(cookieHeader?: string): string | undefined {
    if (!cookieHeader) return undefined;
    const cookies = cookieHeader.split(";").map((c) => c.trim());
    const tokenCookie = cookies.find((c) => c.startsWith("token="));
    return tokenCookie ? decodeURIComponent(tokenCookie.slice("token=".length)) : undefined;
}

function logWsSecurity(
    ip: string,
    type: SecurityIncident,
    details: string,
    userId?: number | null,
): void {
    const cleanIp = ip === "::1" ? "127.0.0.1" : ip.replace(/^::ffff:/, "");
    void prisma.comptes__logs_securite
        .create({
            data: {
                user_id: userId ?? null,
                type_incident: type,
                methode: "WS",
                route: "/socket.io",
                adress_ip: cleanIp.slice(0, 255),
                details: details.slice(0, 255),
            },
        })
        .catch((err) => console.error("[logger] Echec log sécurité WS :", err));
}

export function initChatSocket(httpServer: HttpServer): Server {
    const io = new Server(httpServer, {
        cors: {
            origin: process.env.FRONT_URL || "http://localhost:5173",
            credentials: true,
        },
    });

    //Middleware websocket
    io.use((socket, next) => {
        const ip = socket.handshake.address || "inconnue";
        const cookieToken = extractCookieToken(socket.handshake.headers.cookie);
        const authToken = socket.handshake.auth?.token as string | undefined;
        const token = cookieToken ?? authToken;

        if (!token) {
            logWsSecurity(ip, SECURITY_INCIDENTS.NON_AUTHENTIFIE, "connexion WebSocket sans token");
            next(new Error("401: Authentification requise pour acéder au télégraphe"));
            return;
        }

        try {
            const user = jwt.verify(token, process.env.JWT_SECRET!) as AuthUser;

            //vérification du rôle [editeur ou admin]
            if (!hasPermission(user.role, "chat:access")) {
                logWsSecurity(ip, SECURITY_INCIDENTS.ACCES_REFUSE, `rôle "${user.role}" non autorisé sur le Télégraphe`, user.id,
                );
                next(new Error("403: Messagerie réservée aux administrateur et éditeurs"));
                return;
            }

            socket.data.user = user;
            next();
        } catch {
            logWsSecurity(ip, SECURITY_INCIDENTS.SESSION_INVALIDE, "token WebSocket invalide ou expiré");
            next(new Error("401: Session invalide ou expirée"));
        }
    });

    //temps réel
    io.on("connection", (socket) => {
        const user = socket.data.user as AuthUser;
        console.log(`[Télégraphe] Connecté : user #${user.id} (${user.role})`);

        socket.on("chat:send", async (contenu: unknown) => {
            if (typeof contenu !== "string" || contenu.trim().length === 0 || contenu.trim().length > 255) {
                socket.emit("chat:error", "Le message doit contenir entre 1 et 255 caractères");
                return;
            }

            try {
                //Save SQL
                const savedMessage = await prisma.colonie__messages_chat.create({
                    data: {
                        auteur_id: user.id,
                        contenu: contenu.trim(),
                    },
                    include: {
                        comptes__users: {
                            select: { id: true, pseudo: true, role: true },
                        },
                    },
                });

                //diffusion instant
                io.emit("chat: new_message", savedMessage);
            } catch (error) {
                console.error("[Télégraphe] Erreur sauvegarde message :", error);
                socket.emit("chat:error", "impossible d'envoyer le message");
            }
        });

        socket.on("disconnect", () => {
            console.log(`[Télégraphe] Déconnecté : user #${user.id}`);
        })
    })

    return io;
}