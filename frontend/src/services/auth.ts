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
    pseudo: string;
    email: string;
    password: string;
}

export type RegisterResponse = {
    message?: string;
    twoFactorRequired?: boolean;
    user?: User;
}

export type ApiError = {
    error: string;
}

// Le backend crée le compte, pose le cookie temporaire pending_2fa et envoie le code par email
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
    message?: string;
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
    return data as LoginResponse;
}


type MessageResponse = { message: string };

// Envoie le code saisi. Succès : le backend pose le cookie JWT (connecté).
export async function verify2FA(code: string): Promise<MessageResponse> {
    return postJson<MessageResponse>("/verify-2fa", { code });
}

// Demande un nouveau code (le cookie temporaire suffit, pas de corps).
export async function resend2FA(): Promise<MessageResponse> {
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
    if (!response.ok) return null;
    const data: { user: User | null } = await response.json();
    if (!data.user) return null;
    return data.user;
}

export async function deleteAccount(): Promise<void> {
    let response: Response;
    try {
        response = await fetch(`${AUTH_URL}/me`, {
            method: "DELETE",
            credentials: "include",
        });
    } catch {
        throw new ApiRequestError("Serveur injoignable, réessayez.", 0);
    }

    if (!response.ok) {
        const data: unknown = await response.json().catch(() => null);
        const message =
            data && typeof data === "object" && "error" in data && typeof data.error === "string"
                ? data.error
                : "La suppression du compte a échoué.";
        throw new ApiRequestError(message, response.status);
    }
}
