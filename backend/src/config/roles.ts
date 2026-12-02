export const ROLES = {
    INVITE: "invite",
    UTILISATEUR: "utilisateur",
    EDITEUR: "editeur",
    ADMIN: "admin",
} as const;

export type Role = (typeof ROLES)[keyof typeof ROLES];

export const ROLE_LEVEL: Record<Role, number> = {
    invite: 1,
    utilisateur: 2,
    editeur: 3,
    admin: 4,
};

export const ROLE_DESCRIPTIONS: Record<Role, string> = {
    invite: "Lecture seule : consultation vitrine, éphémérides publiques et journal des survivants.",
    utilisateur: "Citoyen accrédité : achat, vote, panier, factures et notes de quart.",
    editeur: "Intendant : gestion du catalogue/stocks/promos et accès au Télégraphe de l'Ombre.",
    admin: "Grand Conseil : contrôle total",
};