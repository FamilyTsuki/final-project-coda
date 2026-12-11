export const DEMO_ACCOUNT_EMAILS = [
  "utilisateur@colonie07.local",
  "editeur@colonie07.local",
  "admin@colonie07.local",
];

export function skipsTwoFactor(email: string): boolean {
  if (process.env.DEMO_SKIP_2FA !== "true") {
    return false;
  }
  return DEMO_ACCOUNT_EMAILS.includes(email);
}
