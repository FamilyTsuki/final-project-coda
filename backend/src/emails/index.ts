import { sendEmail, type MailResult } from "../lib/mailer.js";
import { twoFactorTemplate, type TwoFactorPurpose } from "./twoFactorCode.js";
import { welcomeTemplate } from "./welcome.js";
import {
    orderConfirmationTemplate,
    type OrderConfirmationEmailData,
} from "./orderConfirmation.js";

export type { OrderConfirmationEmailData };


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

export async function sendOrderConfirmationEmail(
    order: OrderConfirmationEmailData,
): Promise<MailResult> {
    const content = orderConfirmationTemplate(order);
    return sendEmail({ to: order.client.email, ...content });
}