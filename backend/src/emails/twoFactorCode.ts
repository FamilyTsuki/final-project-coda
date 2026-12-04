import { appName, layoutHtml, layoutText } from "./layout.js";

export type EmailContent = { subject: string; text: string; html: string };

export type TwoFactorPurpose = "login" | "register";

export function twoFactorTemplate(
    code: string,
    validiteMinutes: number,
    purpose: TwoFactorPurpose = "login",
): EmailContent {
    const isRegister = purpose === "register";
    const subject = isRegister
        ? `Votre code de vérification ${appName()}`
        : `Votre code de connexion ${appName()}`;
    const intro = isRegister
        ? "Voici votre code pour valider votre inscription et terminer votre connexion :"
        : "Voici votre code pour terminer votre connexion :";
    const warning = isRegister
        ? "Si vous n'êtes pas à l'origine de cette inscription, ignorez simplement cet email."
        : "Si vous n'êtes pas à l'origine de cette demande, ignorez cet email et changez votre mot de passe.";

    const text = layoutText(
        `Bonjour,

${intro}

${code}

Ce code est valable ${validiteMinutes} minutes et ne peut servir qu'une fois.

${warning}`
    );

    const html = layoutHtml(`
<p style="margin:0 0 16px;">Bonjour,</p>
<p style="margin:0 0 16px;">${intro}</p>

<p style="margin:0 0 16px; text-align:center;">
  <span style="display:inline-block; padding:12px 24px; background-color:#f4f1ea; border:1px solid #d6cfc2; border-radius:6px; font-family:'Courier New', monospace; font-size:32px; font-weight:bold; letter-spacing:8px; color:#3b2f2f;">${code}</span>
</p>

<p style="margin:0 0 16px;">Ce code est valable <strong>${validiteMinutes} minutes</strong> et ne peut servir qu'une fois.</p>

<p style="margin:0; font-size:14px; color:#555555;">${warning}</p>
`);

    return { subject, text, html };
}
