import type { ActivitiesResponse, MessageResponse } from "../types/activities";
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

// Obtener todas las actividades
export async function getActivities(): Promise<ActivitiesResponse> {
  const headers = await authHeaders();
  const res = await fetch(`${API_URL}/api/activities`, {
    method: "GET",
    headers,
  });

  const data = await res.json();

  if (!res.ok) {
    if (res.status === 401) {
      await removeToken();
    }
    throw new Error(data.message || "Hubo un error al obtener las actividades");
  }

  return data;
}

// Crear una actividad nueva
export async function createActivity(payload: {title: string, description: string, date: string, totalCapacity: number}): Promise<MessageResponse> {
  const headers = await authHeaders();
  const res = await fetch(`${API_URL}/api/admin/activities`, {
    method: "POST",
    headers,
    body: JSON.stringify(payload)
  });

  const data = await res.json();

  if (!res.ok) {
    if (res.status === 401) {
      await removeToken();
    }
    throw new Error(data.message || "Hubo un error al crear la actividad");
  }

  return data;
}

// Actualizar una actividad
export async function updateActivity(id: string, payload: {title: string, description: string, date: string, totalCapacity: number}): Promise<MessageResponse> {
  const headers = await authHeaders();
  const res = await fetch(`${API_URL}/api/admin/activities/${id}`, {
    method: "PUT",
    headers,
    body: JSON.stringify(payload)
  });

  const data = await res.json();

  if (!res.ok) {
    if (res.status === 401) {
      await removeToken();
    }
    throw new Error(data.message || "Hubo un error al actualizar la actividad");
  }

  return data;
}

// Eliminar una actividad
export async function deleteActivity(id: string): Promise<MessageResponse> {
  const headers = await authHeaders();
  const res = await fetch(`${API_URL}/api/admin/activities/${id}`, {
    method: "DELETE",
    headers,
  });

  const data = await res.json();

  if (!res.ok) {
    if (res.status === 401) {
      await removeToken();
    }
    throw new Error(data.message || "Hubo un error al eliminar la actividad");
  }

  return data;
}