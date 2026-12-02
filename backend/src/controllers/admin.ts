import type { Request, Response } from "express";
import { prisma } from "../lib/prisma.js";
import { ROLES, type Role } from "../config/roles.js";
import { logAdminAction, ADMIN_ACTIONS, LOG_ENTITIES } from "../lib/logger.js";

const VALID_ROLES = Object.values(ROLES) as string[];
const LOGS_LIMIT = 100;
const userSummary = {
  select: { id: true, pseudo: true, email: true },
} as const;

//lister les citoyens
export const getAllUsers = async (
  _req: Request,
  res: Response,
): Promise<void> => {
  const users = await prisma.comptes__users.findMany({
    select: {
      id: true,
      pseudo: true,
      email: true,
      role: true,
      date_creation: true,
    },
    orderBy: { id: "asc" },
  });
  res.json(users);
};

//changer le rôle
export const updateUserRole = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const id = Number(req.params.id);
  const { role } = req.body as { role?: string };

  if (!Number.isInteger(id) || id <= 0) {
    res.status(400).json({ error: "ID utilisateur invalide" });
    return;
  }
  if (!role || !VALID_ROLES.includes(role)) {
    res
      .status(400)
      .json({
        error: `Rôle invalide. Valeurs acceptées : ${VALID_ROLES.join(", ")}`,
      });
    return;
  }

  const before = await prisma.comptes__users.findUnique({
    where: { id },
    select: { role: true },
  });
  if (!before) {
    res.status(404).json({ error: "Utilisateur introuvable" });
    return;
  }

  const updated = await prisma.comptes__users.update({
    where: { id },
    data: { role: role as Role },
    select: { id: true, pseudo: true, email: true, role: true },
  });

  if (before.role !== updated.role) {
    await logAdminAction(req, {
      action: ADMIN_ACTIONS.CHANGEMENT_ROLE,
      entite: LOG_ENTITIES.UTILISATEUR,
      entiteId: id,
      details: {
        pseudo: updated.pseudo,
        avant: before.role,
        apres: updated.role,
      },
    });
  }

  res.json(updated);
};

//Consulte les logs d'accès (connexions, inscriptions, déconnexions...)
export const getAccessLogs = async (
  _req: Request,
  res: Response,
): Promise<void> => {
  const logs = await prisma.comptes__logs_acces.findMany({
    include: { comptes__users: userSummary },
    orderBy: { date_action: "desc" },
    take: LOGS_LIMIT,
  });
  res.json(logs);
};

//Consulte les incidents de sécurité (401 / 403)
export const getSecurityLogs = async (
  _req: Request,
  res: Response,
): Promise<void> => {
  const logs = await prisma.comptes__logs_securite.findMany({
    include: { comptes__users: userSummary },
    orderBy: { date_incident: "desc" },
    take: LOGS_LIMIT,
  });
  res.json(logs);
};

//Consulte l'audit des actions du back-office
export const getAdminActionLogs = async (
  _req: Request,
  res: Response,
): Promise<void> => {
  const logs = await prisma.comptes__logs_actions.findMany({
    include: { comptes__users: userSummary },
    orderBy: { date_action: "desc" },
    take: LOGS_LIMIT,
  });
  res.json(logs);
};
