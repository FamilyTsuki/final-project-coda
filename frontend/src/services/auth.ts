export const AUTH_URL = import.meta.env.VITE_AUTH_URL || '/api/auth';

// Erreur d'API qui garde le statut HTTP (401, 429, 503…) en plus du message,
// pour que la page Verify2FA réagisse différemment selon le cas.
export class ApiRequestError extends Error {
    status: number;
    constructor(message: string, status: number) {
        super(message);
        this.name = "ApiRequestError";
        this.status = status;
    }
}

// MODE SIMULÉ : true tant que le backend 2FA du développeur A n'est pas fusionné.
// À SUPPRIMER (avec tout ce qui l'utilise) avant la PR finale.
const MOCK_2FA = true;
let mockAttempts = 0;
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// Envoie un POST au backend, cookies inclus, avec une gestion d'erreur commune.
async function postJson<T>(path: string, body?: unknown): Promise<T> {
    let response: Response;
    try {
        response = await fetch(`${AUTH_URL}${path}`, {
            method: "POST",
            credentials: "include", // indispensable : envoie et reçoit le cookie temporaire
            headers: body ? { "Content-Type": "application/json" } : undefined,
            body: body ? JSON.stringify(body) : undefined,
        });
    } catch {
        // fetch échoue seulement si le serveur est injoignable (backend arrêté, pas de réseau)
        throw new ApiRequestError("Serveur injoignable, réessayez.", 0);
    }

    // Si la réponse n'est pas du JSON, on évite de planter
    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
        throw new ApiRequestError(data.error || "Une erreur est survenue.", response.status);
    }
    return data as T;
}

export type RegisterData = {
    pseudo: String;
    email: String;
    password: String;
}

export type RegisterResponse = {
    message: String;
    user: {
        id: number;
        pseudo: String;
        email: String;
        role: String;
    }
}

export type ApiError = {
    error: string;
}

// Le backend connecte directement l'utilisateur (cookie httpOnly) après l'inscription
export async function register(data: RegisterData): Promise<RegisterResponse> {
    const response = await fetch(`${AUTH_URL}/register`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
    });

    const result = await response.json();

    if (!response.ok) {
        throw new Error(result.error || "Erreur lors de l'inscription");
    }

    return result;
}

type LoginResponse = {
    message: string;
    twoFactorRequired?: boolean; // true = un code a été envoyé, aller sur /verify
}

export async function login(email: string, password: string):Promise<LoginResponse> {
    const response = await fetch(`${AUTH_URL}/login`, {
        method: "POST",
        credentials: "include",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify({email, password}),
    });

    const data: LoginResponse | ApiError = await response.json();

    if (!response.ok) {
        throw new Error((data as ApiError).error || 'Connexion impossible');
    }
    const result = data as LoginResponse;
    // En mode simulé, on fait comme si le backend demandait un code
    return MOCK_2FA ? { ...result, twoFactorRequired: true } : result;
}


type MessageResponse = { message: string };

// Envoie le code saisi. Succès : le backend pose le cookie JWT (connecté).
export async function verify2FA(code: string): Promise<MessageResponse> {
    if (MOCK_2FA) {
        await wait(500); // simule le temps de réponse, pour tester le blocage des boutons
        if (code === "123456") {
            mockAttempts = 0;
            return { message: "Connecté" };
        }
        mockAttempts++;
        if (mockAttempts > 5) {
            throw new ApiRequestError("Trop de tentatives, reconnectez-vous.", 429);
        }
        throw new ApiRequestError("Code invalide ou expiré.", 401);
    }
    return postJson<MessageResponse>("/verify-2fa", { code });
}

// Demande un nouveau code (le cookie temporaire suffit, pas de corps).
export async function resend2FA(): Promise<MessageResponse> {
    if (MOCK_2FA) {
        await wait(500);
        return { message: "Code renvoyé" };
    }
    return postJson<MessageResponse>("/resend-2fa");
}


// Utilisateur connecté, renvoyé par GET /me
export type User = {
    id: number;
    pseudo: string;
    email: string;
    role: string;
}

// Demande au backend qui est connecté (le cookie httpOnly est envoyé automatiquement)
export async function fetchMe(): Promise<User | null> {
    const response = await fetch(`${AUTH_URL}/me`, { credentials: "include" });
    if (!response.ok) return null; // 401 = pas connecté
    const data: { user: User } = await response.json();
    return data.user;
}
