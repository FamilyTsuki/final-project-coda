import type { Server as HttpServer } from "node:http";
import { Server } from "socket.io";
import jwt from "jsonwebtoken";
import { prisma } from "../lib/prisma.js";
import { hasPermission } from "../config/permissions.js";
import type { AuthUser } from "../middlewares/auth.js";

//lecture cookie depuis header
function extractCookieToken(cookieHeader?: string): string | undefined {
    if (!cookieHeader) return undefined;
    const cookies = cookieHeader.split(";").map((c) => cookieHeader.trim());
    const tokenCookie = cookies.find((c) => c.startsWith("token="));
    return tokenCookie ? decodeURIComponent(tokenCookie.slice("token=".length)) : undefined;
}

export function initChatSocket(httpServer: HttpServer): Server {
    const io = new Server(httpServer, {
        cors: {
            origin: process.env.FRONT_URL || "http://localhost:5173",
            credentials: true,
        },
    });
}