import type { Request, Response } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { prisma } from "../lib/prisma.js";
import { Prisma } from "../../../generated/prisma/client.js";
import { logAccess, logJournal, ACCESS_ACTIONS } from "../lib/logger.js";
import type { AuthUser } from "../middlewares/auth.js";
import type { Role } from "../config/roles.js";
import { send2FACodeEmail, sendWelcomeEmail } from "../emails/index.js";
import type { TwoFactorPurpose } from "../emails/twoFactorCode.js";
import { createCode, verifyCode, cancelPendingCodes } from "../services/twofa.js";
import { grantStarterKit } from "../services/inventory.js";
import { skipsTwoFactor } from "../config/demoAccounts.js";

const SESSION_DURATION_MS = 60 * 60 * 1000;
const PENDING_2FA_DURATION_MS = 10 * 60 * 1000;

const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/",
};

function openSession(res: Response, user: { id: number; role: string }) {
  const token = jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET!, {
    expiresIn: "1h",
  });
  res.cookie("token", token, { ...cookieOptions, maxAge: SESSION_DURATION_MS });
}

function pending_2FA(res: Response, user: { id: number }, flow: TwoFactorPurpose = "login") {
  const token = jwt.sign({ id: user.id, purpose: "2fa", flow }, process.env.JWT_SECRET!, {
    expiresIn: "10m",
  });
  res.cookie("pending_2fa", token, { ...cookieOptions, maxAge: PENDING_2FA_DURATION_MS });
}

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

function readPending2FA(req: Request): { id: number; flow: TwoFactorPurpose } | null {
  const token = (req.cookies as Record<string, string> | undefined)?.pending_2fa;
  if (!token) return null;
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET!) as {
      id: number;
      purpose?: string;
      flow?: string;
    };
    if (payload.purpose !== "2fa") return null;
    return {
      id: payload.id,
      flow: payload.flow === "register" ? "register" : "login",
    };
  } catch {
    return null;
  }
}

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

    if (skipsTwoFactor(user.email)) {
      openSession(res, user);
      await logAccess(req, ACCESS_ACTIONS.CONNEXION, user.id, {
        details: "compte de démo sans 2FA",
      });
      return res.status(200).json({
        message: "Connecté",
        user: { id: user.id, pseudo: user.pseudo, email: user.email, role: user.role },
      });
    }

    // === 2FA : commenter ce bloc pour désactiver la vérification par code email ===
    const result = await createCode(user.id);
    if (result.status === "ok") {
      const mail = await send2FACodeEmail(user.email, result.code);
      if (!mail.ok) {
        console.error("[login] code 2FA non envoyé :", mail.error);
        await cancelPendingCodes(user.id);
        return res.status(500).json({ error: "Impossible d'envoyer le code." });
      }
      await logAccess(req, ACCESS_ACTIONS.CODE_2FA_ENVOYE, user.id);
    }

    pending_2FA(res, user, "login");
    return res.status(200).json({ twoFactorRequired: true });
    // === Fin du bloc 2FA ===

    /* === Connexion directe sans 2FA : décommenter ce bloc (et commenter le bloc 2FA ci-dessus) pour désactiver la 2FA ===
    openSession(res, user);
    await logAccess(req, ACCESS_ACTIONS.CONNEXION, user.id);

    return res.status(200).json({
      message: "Connecté",
      user: { id: user.id, pseudo: user.pseudo, email: user.email, role: user.role },
    });
    === Fin du bloc sans 2FA === */
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Erreur interne du serveur" });
  }
}

export async function verify2FA(req: Request, res: Response) {
  try {
    const pending = readPending2FA(req);
    if (pending === null) {
      return res.status(401).json({ error: "Session expirée, reconnectez-vous." });
    }
    const userId = pending.id;

    const { code } = req.body ?? {};
    if (typeof code !== "string" || !/^\d{6}$/.test(code)) {
      return res.status(400).json({ error: "Le code doit contenir 6 chiffres." });
    }

    const status = await verifyCode(userId, code);

    if (status === "tooManyRequest") {
      res.clearCookie("pending_2fa", cookieOptions);
      await logAccess(req, ACCESS_ACTIONS.CODE_2FA_INVALIDE, userId, {
        succes: false,
        details: "trop de tentatives",
      });
      return res.status(429).json({ error: "Trop de tentatives. Reconnectez-vous." });
    }

    if (status === "expired") {
      return res.status(401).json({ error: "Code expiré, demandez-en un nouveau." });
    }

    if (status === "invalid") {
      await logAccess(req, ACCESS_ACTIONS.CODE_2FA_INVALIDE, userId, { succes: false });
      return res.status(401).json({ error: "Code incorrect." });
    }

    const user = await prisma.comptes__users.findUnique({
      where: { id: userId },
      select: { id: true, pseudo: true, email: true, role: true },
    });
    if (!user) {
      res.clearCookie("pending_2fa", cookieOptions);
      return res.status(401).json({ error: "Compte introuvable." });
    }

    res.clearCookie("pending_2fa", cookieOptions);
    openSession(res, user);

    await logAccess(req, ACCESS_ACTIONS.CODE_2FA_VALIDE, user.id);
    await logAccess(req, ACCESS_ACTIONS.CONNEXION, user.id);

    if (pending.flow === "register") {
      await logJournal(`Un nouveau survivant, ${user.pseudo}, a rejoint la colonie.`, user.id);
      void sendWelcomeEmail(user.pseudo, user.email).then((welcome) => {
        if (!welcome.ok) {
          console.error("[verify2FA] email de bienvenue non envoyé :", welcome.error);
        }
      });
    }

    return res.status(200).json({ message: "Connecté", user });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Erreur interne du serveur" });
  }
}

export async function resend2FA(req: Request, res: Response) {
  try {
    const pending = readPending2FA(req);
    if (pending === null) {
      return res.status(401).json({ error: "Session expirée, reconnectez-vous." });
    }
    const userId = pending.id;

    const user = await prisma.comptes__users.findUnique({
      where: { id: userId },
      select: { id: true, email: true },
    });
    if (!user) {
      res.clearCookie("pending_2fa", cookieOptions);
      return res.status(401).json({ error: "Compte introuvable." });
    }

    const result = await createCode(user.id);
    if (result.status === "tooSoon") {
      return res.status(429).json({
        error: `Patientez ${result.retryAfterSec} s avant de redemander un code.`,
        retryAfterSec: result.retryAfterSec,
      });
    }

    const mail = await send2FACodeEmail(user.email, result.code, 10, pending.flow);
    if (!mail.ok) {
      console.error("[resend2FA] code 2FA non envoyé :", mail.error);
      await cancelPendingCodes(user.id);
      return res.status(500).json({ error: "Impossible d'envoyer le code." });
    }

    pending_2FA(res, user, pending.flow);
    await logAccess(req, ACCESS_ACTIONS.CODE_2FA_ENVOYE, user.id);

    return res.status(200).json({ message: "Un nouveau code vous a été envoyé." });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Erreur interne du serveur" });
  }
}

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

    try {
      await grantStarterKit(user.id);
    } catch (kitError) {
      console.error("[register] Echec attribution kit de départ :", kitError);
    }

    // === 2FA : commenter ce bloc pour désactiver la vérification par code email ===
    const result = await createCode(user.id);
    if (result.status !== "ok") {
      await prisma.comptes__users.delete({ where: { id: user.id } });
      return res.status(500).json({ error: "Impossible de générer le code de vérification." });
    }

    const mail = await send2FACodeEmail(user.email, result.code, 10, "register");
    if (!mail.ok) {
      console.error("[register] code 2FA non envoyé :", mail.error);
      await prisma.comptes__users.delete({ where: { id: user.id } });
      return res.status(500).json({ error: "Impossible d'envoyer le code." });
    }

    res.clearCookie("token", cookieOptions);
    pending_2FA(res, user, "register");

    await logAccess(req, ACCESS_ACTIONS.INSCRIPTION, user.id, {
      details: "en attente de validation 2FA",
    });
    await logAccess(req, ACCESS_ACTIONS.CODE_2FA_ENVOYE, user.id);

    return res.status(201).json({ message: "Compte créé", twoFactorRequired: true });
    // === Fin du bloc 2FA ===

    /* === Connexion automatique directe sans 2FA : décommenter ce bloc (et commenter le bloc 2FA ci-dessus) pour désactiver la 2FA ===
    openSession(res, user);

    await logAccess(req, ACCESS_ACTIONS.INSCRIPTION, user.id, {
      details: "connexion automatique après inscription",
    });
    await logJournal(`Un nouveau survivant, ${user.pseudo}, a rejoint la colonie.`, user.id);

    void sendWelcomeEmail(user.pseudo, user.email).then((welcome) => {
      if (!welcome.ok) {
        console.error("[register] email de bienvenue non envoyé :", welcome.error);
      }
    });

    return res.status(201).json({ message: "Compte créé", user });
    === Fin du bloc sans 2FA === */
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

export async function logout(req: Request, res: Response) {
  const sessionUser = readSessionUser(req);
  res.clearCookie("token", cookieOptions);
  res.clearCookie("pending_2fa", cookieOptions);

  if (sessionUser) {
    await logAccess(req, ACCESS_ACTIONS.DECONNEXION, sessionUser.id);
  }
  return res.status(200).json({ message: "Déconnexion réussie" });
}

export async function deleteAccount(_req: Request, res: Response) {
  const userId = res.locals.user?.id;
  if (!userId) {
    return res.status(401).json({ error: "Non connecté" });
  }

  try {
    const user = await prisma.comptes__users.findUnique({
      where: { id: userId },
      select: { id: true },
    });
    if (!user) {
      res.clearCookie("token", cookieOptions);
      return res.status(401).json({ error: "Compte introuvable" });
    }

    await prisma.$transaction(async (tx) => {
      await tx.boutique__commandes.deleteMany({ where: { user_id: userId } });
      await tx.comptes__users.delete({ where: { id: userId } });
    });

    res.clearCookie("token", cookieOptions);
    res.clearCookie("pending_2fa", cookieOptions);
    await logAccess(_req, ACCESS_ACTIONS.SUPPRESSION_COMPTE, null);
    return res.status(204).send();
  } catch (error) {
    console.error("[deleteAccount] Échec de la suppression du compte :", error);
    return res.status(500).json({ error: "Impossible de supprimer le compte pour le moment." });
  }
}

export async function me(_req: Request, res: Response) {
  try {
    if (!res.locals.user) {
      return res.status(200).json({ user: null });
    }

    const user = await prisma.comptes__users.findUnique({
      where: { id: res.locals.user.id },
      select: { id: true, pseudo: true, email: true, role: true },
    });

    if (!user) {
      return res.status(200).json({ user: null });
    }

    return res.status(200).json({ user });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Erreur interne du serveur" });
  }
}
