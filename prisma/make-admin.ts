import "dotenv/config";
import { prisma } from "../backend/src/lib/prisma.js";
import { ROLES } from "../backend/src/config/roles.js";

// Usage : npm run make-admin -- utilisateur@exemple.fr
async function main() {
  const email = process.argv[2]?.trim();

  if (!email) {
    console.error("Email manquant. Usage : npm run make-admin -- utilisateur@exemple.fr");
    process.exit(1);
  }

  const user = await prisma.comptes__users.findUnique({ where: { email } });

  if (!user) {
    console.error(`Aucun compte avec l'email ${email}.`);
    process.exit(1);
  }

  if (user.role === ROLES.ADMIN) {
    console.log(`${user.pseudo} (${email}) est déjà admin.`);
    return;
  }

  await prisma.comptes__users.update({
    where: { id: user.id },
    data: { role: ROLES.ADMIN },
  });

  console.log(`${user.pseudo} (${email}) : ${user.role} -> ${ROLES.ADMIN}.`);
  console.log("L'utilisateur doit se déconnecter puis se reconnecter pour que le rôle soit pris en compte.");
}

main()
  .catch((err) => {
    console.error("Erreur make-admin :", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
