import type { Request, Response } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { prisma } from "../lib/prisma.js";
import { Prisma } from "../../../generated/prisma/client.js";
import { logAccess, logJournal, ACCESS_ACTIONS } from "../lib/logger.js";
import type { AuthUser } from "../middlewares/auth.js";
import type { Role } from "../config/roles.js";
import { sendWelcomeEmail } from "../emails/index.js";

const SESSION_DURATION_MS = 60 * 60 * 1000; // 1h, comme le JWT

const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/",
};

// Crée le JWT et le dépose dans un cookie httpOnly (utilisé par login ET register)
function openSession(res: Response, user: { id: number; role: string }) {
  const token = jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET!, {
    expiresIn: "1h",
  });
  res.cookie("token", token, { ...cookieOptions, maxAge: SESSION_DURATION_MS });
}

// Lit le token du cookie sans bloquer la requête (utile pour la déconnexion)
function readSessionUser(req: Request): AuthUser | null {
  const token = (req.cookies as Record<string, string> | undefined)?.token;
  if (!token) return null;
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET!) as AuthUser;
    return { id: payload.id, role: payload.role as Role };
  } catch {
    return null;
  }
}

// fonction login
export async function login(req: Request, res: Response) {
  try {
    const { email, password } = req.body ?? {};

    if (typeof email !== "string" || typeof password !== "string" || !email || !password) {
      return res.status(400).json({ error: "Veuillez remplir tous les champs !" });
    }

    const user = await prisma.comptes__users.findUnique({ where: { email } });

    if (user === null) {
      await logAccess(req, ACCESS_ACTIONS.ECHEC_CONNEXION, null, {
        succes: false,
        details: `email inconnu : ${email}`,
      });
      return res.status(401).json({ error: "Identifiants incorrects." });
    }

    if (!(await bcrypt.compare(password, user.mdp_hash))) {
      await logAccess(req, ACCESS_ACTIONS.ECHEC_CONNEXION, user.id, {
        succes: false,
        details: "mot de passe incorrect",
      });
      return res.status(401).json({ error: "Identifiants incorrects." });
    }

    openSession(res, user);
    await logAccess(req, ACCESS_ACTIONS.CONNEXION, user.id);

    return res.status(200).json({
      message: "Connecté",
      user: { id: user.id, pseudo: user.pseudo, email: user.email, role: user.role },
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Erreur interne du serveur" });
  }
}

// fonction register : crée le compte puis connecte directement l'utilisateur
export async function register(req: Request, res: Response) {
  try {
    const { pseudo, email, password } = req.body ?? {};

    if (!pseudo || !email || !password) {
      return res.status(400).json({ error: "Veuillez remplir tous les champs !" });
    }
    if (typeof pseudo !== "string" || typeof email !== "string" || typeof password !== "string") {
      return res.status(400).json({ error: "Format invalide." });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await prisma.comptes__users.create({
      data: { pseudo, email, mdp_hash: hashedPassword },
      select: { id: true, pseudo: true, email: true, role: true },
    });

    // Connexion automatique après l'inscription
    openSession(res, user);

    await logAccess(req, ACCESS_ACTIONS.INSCRIPTION, user.id, {
      details: "connexion automatique après inscription",
    });
    await logJournal(`Un nouveau survivant, ${user.pseudo}, a rejoint la colonie.`, user.id);

    void sendWelcomeEmail(user.pseudo, user.email).then((result) => {
      if (!result.ok) {
        console.error("[register] email de bienvenue non envoyé :", result.error);
      }
    });

    return res.status(201).json({ message: "Compte créé", user });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      await logAccess(req, ACCESS_ACTIONS.ECHEC_INSCRIPTION, null, {
        succes: false,
        details: "email ou pseudo déjà utilisé",
      });
      return res.status(409).json({ error: "Email ou pseudo déjà utilisé." });
    }
    console.error(error);
    return res.status(500).json({ error: "Erreur interne du serveur" });
  }
}

// fonction logout
export async function logout(req: Request, res: Response) {
  const sessionUser = readSessionUser(req);
  res.clearCookie("token", cookieOptions);

  if (sessionUser) {
    await logAccess(req, ACCESS_ACTIONS.DECONNEXION, sessionUser.id);
  }
  return res.status(200).json({ message: "Déconnexion réussie" });
}

// fonction /me
export async function me(_req: Request, res: Response) {
  try {
    if (!res.locals.user) {
      return res.status(401).json({ error: "Non connecté" });
    }

    const user = await prisma.comptes__users.findUnique({
      where: { id: res.locals.user.id },
      select: { id: true, pseudo: true, email: true, role: true },
    });

    if (!user) {
      return res.status(401).json({ error: "Non connecté" });
    }

    return res.status(200).json({ user });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Erreur interne du serveur" });
  }
}
