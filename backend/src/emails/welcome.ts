import { appName, escapeHtml, layoutHtml, layoutText } from "./layout.js";

import type { EmailContent } from "./twoFactorCode.js";

export function welcomeTemplate(pseudo: string): EmailContent {
    const name = appName();
    const subject = `Bienvenue sur ${name}, ${pseudo} !`;
    const text = layoutText(
        `Bonjour ${pseudo},

Votre compte a bien été créé.

À chaque connexion, un code vous sera envoyé à cette adresse pour sécuriser votre compte.

À bientôt,
L'équipe ${name}`
    );

    const safePseudo = escapeHtml(pseudo);
    const safeName = escapeHtml(name);

    const html = layoutHtml(`
<p style="margin:0 0 16px;">Bonjour <strong>${safePseudo}</strong>,</p>
<p style="margin:0 0 16px;">Votre compte a bien été créé.</p>
<p style="margin:0 0 16px;">À chaque connexion, un code vous sera envoyé à cette adresse pour sécuriser votre compte.</p>
<p style="margin:0;">À bientôt,<br>L'équipe ${safeName}</p>
`);

    return { subject, text, html };
}