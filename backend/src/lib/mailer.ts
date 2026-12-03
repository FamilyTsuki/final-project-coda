import {Resend} from "resend";

export type MailResult = {ok: true; id: string;} | {ok: false; error: string};

type MailInput = {
    to: string;
    subject: string;
    text: string;
    html: string;
}

let client: Resend | null = null;

function getClient(): Resend | null {
    const key = process.env.RESEND_API_KEY;
    if (!key) {
        console.error("[mailer] RESEND_API_KEY manquante");
        return null;
    }
    client ??= new Resend(key);
    return client;
}

export async function sendEmail({ to, subject, text, html }: MailInput): Promise<MailResult> {
    const resend = getClient();
    if (!resend) return { ok: false, error: "Clé API Resend manquante" };

    try {
        const {data, error} = await resend.emails.send({
            from: process.env.MAIL_FROM ?? "onboarding@resend.dev",
            to,
            subject,
            text,
            html,
        });

        if (error || !data) {
            console.error("[mailer] échec de l'envoi :", error?.message);
            return {ok: false, error: error?.message ?? "Envoi impossible"};
        }

        return {ok: true, id: data.id};
    }
    catch (err) {
        console.error("[mailer] erreur inattendue :", err);
        return {ok: false, error: "Envoi impossible"};
    }
}

