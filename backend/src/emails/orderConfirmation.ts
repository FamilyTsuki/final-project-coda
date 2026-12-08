import { appName, escapeHtml, layoutHtml, layoutText } from "./layout.js";
import type { EmailContent } from "./twoFactorCode.js";

export interface OrderConfirmationEmailData {
    id: number;
    id_facture: number | null;
    total: number;
    date_commande: string;
    lignes: Array<{
        produit_id: number;
        nom: string;
        quantite: number;
        prix_unitaire: number;
    }>;
    sous_total: number;
    remise: number;
    frais_livraison: number;
    code_promo: string | null;
    pourcentage_remise: number | null;
    paiement: "carte" | "troc" | null;
    livraison: {
        destinataire: string;
        secteur: string;
        adresse: string;
        creneau: "matin" | "soir";
        instructions: string;
    } | null;
    client: {
        pseudo: string;
        email: string;
    };
}

const numberFormat = new Intl.NumberFormat("fr-FR");

const PAYMENT_LABELS: Record<"carte" | "troc", string> = {
    carte: "Carte bancaire (simulé)",
    troc: "Troc (à valider au guichet)",
};

const SLOT_LABELS: Record<"matin" | "soir", string> = {
    matin: "Quart du matin (06:00 – 14:00)",
    soir: "Quart du soir (14:00 – 22:00)",
};

function formatTokens(value: number): string {
    return `${numberFormat.format(value)} jetons`;
}

function formatReference(prefix: "CV" | "F", numberId: number, dateIso: string): string {
    const parsedYear = new Date(dateIso).getFullYear();
    const year = Number.isNaN(parsedYear) ? new Date().getFullYear() : parsedYear;
    return `${prefix}-${year}-${String(numberId).padStart(4, "0")}`;
}

export function orderConfirmationTemplate(order: OrderConfirmationEmailData): EmailContent {
    const name = appName();
    const numCommande = formatReference("CV", order.id, order.date_commande);
    const numFacture = formatReference("F", order.id_facture ?? order.id, order.date_commande);
    const paymentLabel = order.paiement ? PAYMENT_LABELS[order.paiement] : "En attente";
    const frontUrl = (process.env.FRONT_URL || "http://localhost:5173").replace(/\/$/, "");
    const invoiceUrl = `${frontUrl}/factures/${order.id}`;

    const subject = `Confirmation de votre commande ${numCommande} — ${name}`;

    const linesText = order.lignes
        .map(
            (ligne) =>
                `- ${ligne.nom} × ${ligne.quantite} (${formatTokens(ligne.prix_unitaire)} / u) : ${formatTokens(ligne.prix_unitaire * ligne.quantite)}`,
        )
        .join("\n");

    const discountText =
        order.remise > 0
            ? `\nRemise${order.code_promo ? ` (${order.code_promo})` : ""} : -${formatTokens(order.remise)}`
            : "";

    const deliveryText = order.livraison
        ? `\n\nLivraison :\n${order.livraison.destinataire}\n${order.livraison.secteur} — ${order.livraison.adresse}\nCréneau : ${SLOT_LABELS[order.livraison.creneau]}${
              order.livraison.instructions ? `\nInstructions : ${order.livraison.instructions}` : ""
          }`
        : "";

    const text = layoutText(
        `Bonjour ${order.client.pseudo},

Votre commande ${numCommande} a bien été enregistrée et réglée.

Commande : ${numCommande}
Facture : ${numFacture}
Moyen de paiement : ${paymentLabel}

Détail de votre commande :
${linesText}

Sous-total : ${formatTokens(order.sous_total)}${discountText}
Coursier à vapeur : ${formatTokens(order.frais_livraison)}
Total réglé : ${formatTokens(order.total)}${deliveryText}

Consulter votre facture : ${invoiceUrl}`,
    );

    const safePseudo = escapeHtml(order.client.pseudo);
    const safeNumCommande = escapeHtml(numCommande);
    const safeNumFacture = escapeHtml(numFacture);
    const safePaymentLabel = escapeHtml(paymentLabel);
    const safeInvoiceUrl = escapeHtml(invoiceUrl);

    const rowsHtml = order.lignes
        .map((ligne) => {
            const safeNom = escapeHtml(ligne.nom);
            const lineTotal = ligne.prix_unitaire * ligne.quantite;
            return `<tr>
  <td style="padding:8px 6px; border-bottom:1px solid #eeeeee;">${safeNom}</td>
  <td style="padding:8px 6px; border-bottom:1px solid #eeeeee; text-align:right;">${ligne.quantite}</td>
  <td style="padding:8px 6px; border-bottom:1px solid #eeeeee; text-align:right;">${escapeHtml(formatTokens(ligne.prix_unitaire))}</td>
  <td style="padding:8px 6px; border-bottom:1px solid #eeeeee; text-align:right;">${escapeHtml(formatTokens(lineTotal))}</td>
</tr>`;
        })
        .join("\n");

    const discountRowHtml =
        order.remise > 0
            ? `<tr>
  <td colspan="3" style="padding:6px; text-align:right; color:#555555;">Remise${order.code_promo ? ` (${escapeHtml(order.code_promo)})` : ""}</td>
  <td style="padding:6px; text-align:right; color:#555555;">− ${escapeHtml(formatTokens(order.remise))}</td>
</tr>`
            : "";

    const deliveryHtml = order.livraison
        ? `<div style="margin:0 0 20px; padding:14px 16px; background-color:#f4f1ea; border:1px solid #d6cfc2; border-radius:6px; font-size:14px;">
  <p style="margin:0 0 6px; font-weight:bold; color:#3b2f2f;">Informations de livraison</p>
  <p style="margin:0 0 4px;"><strong>${escapeHtml(order.livraison.destinataire)}</strong></p>
  <p style="margin:0 0 4px;">${escapeHtml(order.livraison.secteur)} — ${escapeHtml(order.livraison.adresse)}</p>
  <p style="margin:0;">Créneau : ${escapeHtml(SLOT_LABELS[order.livraison.creneau])}</p>${
            order.livraison.instructions
                ? `\n  <p style="margin:6px 0 0; color:#555555;">Instructions : ${escapeHtml(order.livraison.instructions)}</p>`
                : ""
        }
</div>`
        : "";

    const html = layoutHtml(`
<p style="margin:0 0 16px;">Bonjour <strong>${safePseudo}</strong>,</p>
<p style="margin:0 0 16px;">Merci pour votre confiance ! Votre commande a bien été enregistrée et réglée.</p>

<div style="margin:0 0 20px; padding:14px 16px; background-color:#f4f1ea; border:1px solid #d6cfc2; border-radius:6px; font-size:14px;">
  <p style="margin:0 0 4px;"><strong>Commande :</strong> ${safeNumCommande}</p>
  <p style="margin:0 0 4px;"><strong>Facture :</strong> ${safeNumFacture}</p>
  <p style="margin:0;"><strong>Paiement :</strong> ${safePaymentLabel}</p>
</div>

<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 20px; border-collapse:collapse; font-size:14px;">
  <thead>
    <tr style="background-color:#f4f1ea; color:#3b2f2f;">
      <th align="left" style="padding:8px 6px; border-bottom:1px solid #d6cfc2;">Article</th>
      <th align="right" style="padding:8px 6px; border-bottom:1px solid #d6cfc2;">Qté</th>
      <th align="right" style="padding:8px 6px; border-bottom:1px solid #d6cfc2;">P.U.</th>
      <th align="right" style="padding:8px 6px; border-bottom:1px solid #d6cfc2;">Total</th>
    </tr>
  </thead>
  <tbody>
    ${rowsHtml}
    <tr>
      <td colspan="3" style="padding:6px; text-align:right; color:#555555;">Sous-total</td>
      <td style="padding:6px; text-align:right;">${escapeHtml(formatTokens(order.sous_total))}</td>
    </tr>
    ${discountRowHtml}
    <tr>
      <td colspan="3" style="padding:6px; text-align:right; color:#555555;">Coursier à vapeur</td>
      <td style="padding:6px; text-align:right;">${escapeHtml(formatTokens(order.frais_livraison))}</td>
    </tr>
    <tr>
      <td colspan="3" style="padding:10px 6px 6px; text-align:right; font-weight:bold; border-top:2px solid #3b2f2f;">Total réglé</td>
      <td style="padding:10px 6px 6px; text-align:right; font-weight:bold; border-top:2px solid #3b2f2f;">${escapeHtml(formatTokens(order.total))}</td>
    </tr>
  </tbody>
</table>

${deliveryHtml}

<p style="margin:0; text-align:center;">
  <a href="${safeInvoiceUrl}" style="display:inline-block; padding:12px 24px; background-color:#3b2f2f; color:#f4f1ea; text-decoration:none; border-radius:6px; font-weight:bold;">Consulter ma facture</a>
</p>
`);

    return { subject, text, html };
}
