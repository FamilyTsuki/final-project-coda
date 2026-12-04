import "dotenv/config";
import { varyProductPrices } from "../controllers/pricevariation.js";
import { prisma } from "../lib/prisma.js";

try {
  await varyProductPrices();
  console.log("Prix et stocks de référence adaptés avec succès.");
} catch (error) {
  console.error("Impossible d'adapter les prix:", error);
  process.exitCode = 1;
} finally {
  await prisma.$disconnect();
}
