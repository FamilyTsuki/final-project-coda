export const ROLES = {
    INVITE: "invite",
    UTILISATEUR: "utilisateur",
    EDITEUR: "editeur",
    ADMIN: "admin",
} as const;

export type Role = (typeof ROLES)[keyof typeof ROLES];
