import type { MyReservationsResponse, ReservationByActivityResponse, MessageResponse } from "../types/reservations";
import { getToken, removeToken } from "./auth";

const API_URL = import.meta.env.VITE_BACK_ORIGIN || "http://localhost:5000";

// Funcion para obtener los headers con el token
async function authHeaders() {
    const token = await getToken();
    const headers: Record<string, string> = { "Content-Type": "application/json" };
    if (token) {
        headers.Authorization = `Bearer ${token}`;
    }
    return headers;
}

// Obtener todas las reservas del usuario
export async function getMyReservations(): Promise<MyReservationsResponse> {
    const headers = await authHeaders();
    const res = await fetch(`${API_URL}/api/reservations/me`, {
        method: "GET",
        headers,
    });

    const data = await res.json();

    if (!res.ok) {
        if (res.status === 401) {
            await removeToken();
        }
        throw new Error(data.message || "Hubo un error al obtener sus reservas");
    }

    return data;
}

// Hacer una reserva de una actividad
export async function createReservation(activityId: string): Promise<MessageResponse> {
    const headers = await authHeaders();
    const res = await fetch(`${API_URL}/api/reservations`, {
        method: "POST",
        headers,
        body: JSON.stringify({ activityId })
    });

    const data = await res.json();

    if (!res.ok) {
        if (res.status === 401) {
            await removeToken();
        }
        throw new Error(data.message || "Hubo un error al realizar la reserva");
    }

    return data;
}

// cancelar una reserva
export async function cancelReservation(reservationId: string): Promise<MessageResponse> {
    const headers = await authHeaders();
    const res = await fetch(`${API_URL}/api/reservations/${reservationId}`, {
        method: "DELETE",
        headers,
    });

    const data = await res.json();

    if (!res.ok) {
        if (res.status === 401) {
            await removeToken();
        }
        throw new Error(data.message || "Hubo un error al cancelar la reserva");
    }

    return data;
}

// Obtener todas las reservas de una actividad
export async function getReservationsByActivity(activityId: string): Promise<ReservationByActivityResponse> {
    const headers = await authHeaders();
    const res = await fetch(`${API_URL}/api/admin/reservations/${activityId}`, {
        method: "GET",
        headers,
    });

    const data = await res.json();

    if (!res.ok) {
        if (res.status === 401) {
            await removeToken();
        }
        throw new Error(data.message || "Hubo un error al obtener las reservas de la actividad");
    }

    return data;
}