import { sendEmail, type MailResult } from "../lib/mailer.js";
import { twoFactorTemplate, type TwoFactorPurpose } from "./twoFactorCode.js";
import { welcomeTemplate } from "./welcome.js";


export async function send2FACodeEmail(
    email: string,
    code: string,
    validiteMinutes = 10,
    purpose: TwoFactorPurpose = "login",
): Promise<MailResult> {
    const content = twoFactorTemplate(code, validiteMinutes, purpose);
    return sendEmail({ to: email, ...content });
}

export async function sendWelcomeEmail(pseudo: string, email: string): Promise<MailResult> {
    const content = welcomeTemplate(pseudo);
    return sendEmail({ to: email, ...content });
}