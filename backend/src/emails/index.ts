import { sendEmail, type MailResult } from "../lib/mailer.js";
import { twoFactorTemplate } from "./twoFactorCode.js";
import { welcomeTemplate } from "./welcome.js";


export async function send2FACodeEmail(
    email: string,
    code: string,
    validiteMinutes = 10
): Promise<MailResult> {
    const content = twoFactorTemplate(code, validiteMinutes);
    return sendEmail({ to: email, ...content });
}

export async function sendWelcomeEmail(pseudo: string, email: string): Promise<MailResult> {
    const content = welcomeTemplate(pseudo);
    return sendEmail({ to: email, ...content });
}