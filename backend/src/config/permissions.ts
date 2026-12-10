import { ROLES, type Role } from "./roles.js";
const { INVITE, UTILISATEUR, EDITEUR, ADMIN } = ROLES;

export const PERMISSIONS = {
    //boutique & bourse du cuivre
    "products:read": [INVITE, UTILISATEUR, EDITEUR, ADMIN],
    "products:like": [UTILISATEUR, EDITEUR, ADMIN],
    "products:manage": [EDITEUR, ADMIN],
    "promos:manage": [ADMIN],

    //panier & commandes
    "cart:use": [UTILISATEUR, EDITEUR, ADMIN],
    "orders:create": [UTILISATEUR, EDITEUR, ADMIN],
    "orders:readOwn": [UTILISATEUR, EDITEUR, ADMIN],
    "orders:readAll": [ADMIN],

    //modules de survie
    "toxicity:read": [INVITE, UTILISATEUR, EDITEUR, ADMIN],
    "calendar:read": [INVITE, UTILISATEUR, EDITEUR, ADMIN],
    "calendar:manage": [ADMIN],
    "shifts:write": [UTILISATEUR, EDITEUR, ADMIN],
    "chat:access": [EDITEUR, ADMIN],
    "contact:send": [INVITE, UTILISATEUR, EDITEUR, ADMIN],
    "journal:read": [INVITE, UTILISATEUR, EDITEUR, ADMIN],

    // sulfur
    "toxicity:simulate": [ADMIN],

    // votes
    "votes:read": [INVITE, UTILISATEUR, EDITEUR, ADMIN],
    "votes:create": [UTILISATEUR, EDITEUR, ADMIN],
    "votes:manage": [ADMIN],

    //admin & sécure
    "dashboard:access": [ADMIN],
    "users:manage": [ADMIN],
    "logs:read": [ADMIN],
    'reception:read': [ADMIN, EDITEUR],
} as const satisfies Record<string, readonly Role[]>;

export type Permission = keyof typeof PERMISSIONS;

export const hasPermission = (role: Role, permission: Permission): boolean => {
    return (PERMISSIONS[permission] as readonly Role[]).includes(role);
};