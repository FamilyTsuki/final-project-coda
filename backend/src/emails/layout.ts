export function escapeHtml(value: string): string {
    return value
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}

export function appName(): string {
    return process.env.APP_NAME ?? "Cendres et Vapeur";
}


export function layoutHtml(contentHtml: string): string {
    const name = escapeHtml(appName());

    return `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${name}</title>
</head>
<body style="margin:0; padding:0; background-color:#f4f1ea;">

  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#f4f1ea;">
    <tr>
      <td align="center" style="padding:24px 12px;">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px; background-color:#ffffff; border-radius:8px;">
          <tr>
            <td style="padding:24px; background-color:#3b2f2f; color:#f4f1ea; font-family:Georgia, serif; font-size:22px; border-radius:8px 8px 0 0;">
              ${name}
            </td>
          </tr>
          <tr>
            <td style="padding:24px; font-family:Arial, sans-serif; font-size:16px; line-height:1.5; color:#222222;">
              ${contentHtml}
            </td>
          </tr>
          <tr>
            <td style="padding:16px 24px; font-family:Arial, sans-serif; font-size:12px; color:#777777; border-top:1px solid #eeeeee;">
              Cet email a été envoyé automatiquement, merci de ne pas y répondre.
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

export function layoutText(contentText: string): string {
    return `${appName()}

${contentText}

--
Cet email a été envoyé automatiquement, merci de ne pas y répondre.`;
}