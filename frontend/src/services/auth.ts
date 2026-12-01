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

export async function register(data: RegisterData): Promise<RegisterResponse> {
    const response = await fetch("http://localhost:3000/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
    });

    const result = await response.json();

    if (!response.ok) {
        throw new Error(result.error || "Erreur lors de l'inscription");
    }

    return result;
}


// Le token est posé par le backend dans un cookie httpOnly
type LoginResponse = {
    message: string;
}

const AUTH_URL = import.meta.env.VITE_AUTH_URL || 'http://localhost:5000/api/auth';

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
