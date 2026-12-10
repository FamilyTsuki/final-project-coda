import type { Request, Response } from "express";
import { existsSync } from "node:fs";
import { mkdir, rm, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { prisma } from "../lib/prisma.js";

const UPLOAD_DIR = fileURLToPath(new URL("../../uploads/products/", import.meta.url));
const DEFAULT_IMAGE = fileURLToPath(new URL("../../assets/image-defaut.webp", import.meta.url));
const ILLUSTRATION_DIR = fileURLToPath(new URL("../../assets/products/", import.meta.url));
const ILLUSTRATION_NAME = /^[a-z0-9-]+\.webp$/;

function readId(raw: string | string[] | undefined): number | null {
  const id = Number(raw);
  if (Number.isInteger(id) && id > 0) {
    return id;
  }
  return null;
}

function imagePath(id: number): string {
  return `${UPLOAD_DIR}${id}.webp`;
}

function isWebp(body: unknown): body is Buffer {
  if (!Buffer.isBuffer(body)) {
    return false;
  }
  return body.subarray(0, 4).toString("ascii") === "RIFF" && body.subarray(8, 12).toString("ascii") === "WEBP";
}

async function illustrationPath(id: number): Promise<string | null> {
  const product = await prisma.boutique__produits.findUnique({ where: { id }, select: { image: true } });
  if (!product || !product.image || !ILLUSTRATION_NAME.test(product.image)) {
    return null;
  }
  const path = `${ILLUSTRATION_DIR}${product.image}`;
  if (!existsSync(path)) {
    return null;
  }
  return path;
}

export async function getProductImage(req: Request, res: Response): Promise<void> {
  const id = readId(req.params.productID);
  if (id === null) {
    res.sendFile(DEFAULT_IMAGE);
    return;
  }
  if (existsSync(imagePath(id))) {
    res.sendFile(imagePath(id));
    return;
  }
  const illustration = await illustrationPath(id);
  if (illustration) {
    res.sendFile(illustration);
    return;
  }
  res.sendFile(DEFAULT_IMAGE);
}

export async function uploadProductImage(req: Request, res: Response): Promise<void> {
  const id = readId(req.params.productID);
  if (id === null) {
    res.status(400).json({ message: "ID invalide" });
    return;
  }
  if (!isWebp(req.body)) {
    res.status(400).json({ message: "Image WebP attendue" });
    return;
  }
  const product = await prisma.boutique__produits.findUnique({ where: { id } });
  if (!product) {
    res.status(404).json({ message: "Produit introuvable" });
    return;
  }
  await mkdir(UPLOAD_DIR, { recursive: true });
  await writeFile(imagePath(id), req.body);
  res.status(204).send();
}

export async function removeProductImage(id: number): Promise<void> {
  await rm(imagePath(id), { force: true });
}
