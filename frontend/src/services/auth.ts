type LoginResponse = {
    token: string;
}

type ApiError = { error: string };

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