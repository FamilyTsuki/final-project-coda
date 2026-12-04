import type { Request, Response } from "express";
import { prisma } from "../lib/prisma.js";

const SUJETS = ["commande", "produit", "compte", "autre"];
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function sendContact(req: Request, res: Response) {
  try {
    const { nom, email, sujet, contenu, numero_commande, consentement } = req.body ?? {};

    // On revérifie côté serveur : le front peut être contourné
    if (typeof nom !== "string" || nom.trim().length < 2 || nom.length > 50) {
      return res.status(400).json({ error: "Nom invalide." });
    }
    if (typeof email !== "string" || !EMAIL.test(email) || email.length > 100) {
      return res.status(400).json({ error: "Email invalide." });
    }
    if (!SUJETS.includes(sujet)) {
      return res.status(400).json({ error: "Objet invalide." });
    }
    if (typeof contenu !== "string" || contenu.trim().length < 10 || contenu.length > 1000) {
      return res.status(400).json({ error: "Message invalide (10 à 1000 caractères)." });
    }
    if (consentement !== true) {
      return res.status(400).json({ error: "Le consentement est obligatoire." });
    }

    // Pas de colonne pour le n° de commande : on l'ajoute en tête du message
    const texte = numero_commande ? `[Commande ${numero_commande}] ${contenu.trim()}` : contenu.trim();

    await prisma.colonie__messages_contact.create({
      data: { nom: nom.trim(), email: email.trim(), sujet, contenu: texte },
    });

    return res.status(201).json({ message: "Missive envoyée." });
  } catch (error) {
    console.error("[contact]", error);
    return res.status(500).json({ error: "Erreur lors de l'envoi du message." });
  }
}