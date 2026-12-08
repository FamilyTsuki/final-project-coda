import type { Request, Response } from "express";
import { prisma } from "../lib/prisma.js";

const VALID_EVENT_TYPES = new Set(["matin", "soir"]);
const ISO_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

function parseIsoDay(raw: unknown): Date | null {
    if (typeof raw !== "string" || !ISO_DATE_PATTERN.test(raw.trim())) return null;
    const parsed = new Date(`${raw.trim()}T00:00:00.000Z`);
    return Number.isNaN(parsed.getTime()) ? null : parsed;
}

function formatIsoDay(date: Date): string {
    return date.toISOString().slice(0, 10);
}