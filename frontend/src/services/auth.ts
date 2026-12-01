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
    error: String;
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


type LoginResponse = {
    token: string;
}

export async function login(email: string, password: string):Promise<LoginResponse> {
    const response = await fetch(`${import.meta.env.VITE_AUTH_URL}/login`, {
        method: "POST",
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
