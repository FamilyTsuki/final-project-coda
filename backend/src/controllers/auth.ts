import type { Request, Response } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { prisma } from "../lib/prisma.js";
import { Prisma } from "../../../generated/prisma/client.js";
import { sendWelcomeEmail } from "../emails/index.js";


const cookieOptions = {
  httpOnly: true,                                
  secure: process.env.NODE_ENV === "production", 
  sameSite: "lax" as const,
  path: "/",
};


// fonction login
export async function login(req: Request, res: Response) {
  try {
    const { email, password } = req.body ?? {};

    if (typeof email !== "string" || typeof password !== "string" || !email || !password) {
      return res.status(400).json({ error: "Veuillez remplir tous les champs !" });
    }

    const user = await prisma.comptes__users.findUnique({ where: { email } });

    if (user === null || !(await bcrypt.compare(password, user.mdp_hash))) {
      return res.status(401).json({ error: "Identifiants incorrects." });
    }

    const token = jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET!, { expiresIn: "1h" });
    res.cookie("token", token, { ...cookieOptions, maxAge: 60 * 60 * 1000 }); // 1h, comme le JWT
    return res.status(200).json({ message: "Connecté" });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Erreur interne du serveur" });
  }
}

// fonction register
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

    void sendWelcomeEmail(user.pseudo, user.email).then((result) => {
      if (!result.ok) {
        console.error("[register] email de bienvenue non envoyé :", result.error);
      }
    });

    return res.status(201).json({ message: "Compte créé", user });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return res.status(409).json({ error: "Email ou pseudo déjà utilisé." });
    }
    console.error(error);
    return res.status(500).json({ error: "Erreur interne du serveur" });
  }
}

// fonction logout
export function logout(_req: Request, res: Response) {
  res.clearCookie("token", cookieOptions);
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