import type { User } from "../interfaces";
import type { AuthStore } from "../types/auth";

const API_URL = import.meta.env.VITE_BACK_ORIGIN || "http://localhost:5000";

// Función para registrar un usuario
export async function register(name: string, email: string, password: string, confirmPassword: string) {
    const res = await fetch(`${API_URL}/api/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password, confirmPassword })
    })

    const data = await res.json();

    if (!res.ok) {
        throw new Error(data.message || "Hubo un error al registrar el usuario");
    }

    return data;
}

// Función para iniciar sesión
export async function login(email: string, password: string) {
    const res = await fetch(`${API_URL}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password })
    })

    const data = await res.json();

    if (!res.ok) {
        throw new Error(data.message || "Hubo un error al iniciar sesión");
    }

    await saveToken(data.token, data.user);
    return data;
}

// Función para obtener el usuario actual
export async function me() {
    const token = await getToken();
    if (token === null) throw new Error("No hay token");
    const res = await fetch(`${API_URL}/api/auth/me`, {
        method: "GET",
        headers: { "Content-Type": "application/json", "Authorization": `Bearer ${token}` }
    })

    const data = await res.json();

    if (!res.ok) {
        await removeToken();
        throw new Error(data.message || "El token no es válido o ha expirado");
    }

    return data;
}

// Función para guardar el token y el usuario
export async function saveToken(token: string, data: User) {
    const auth: AuthStore = { token, user: data };
    await window.api.saveAuth(auth);
}

// Función para obtener el token
export async function getToken() {
    const auth = await window.api.getAuth();
    return auth?.token ?? null;
}

// Función para obtener el usuario
export async function getUser() {
    const auth = await window.api.getAuth();
    return auth?.user ?? null;
}

// Función para eliminar el token y el usuario
export async function removeToken() {
    await window.api.removeAuth();
}