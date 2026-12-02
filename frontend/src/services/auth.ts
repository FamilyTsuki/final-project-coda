export const AUTH_URL = import.meta.env.VITE_AUTH_URL || '/api/auth';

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
