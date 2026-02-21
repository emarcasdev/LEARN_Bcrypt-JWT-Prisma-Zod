import { z } from "zod";

// Validador para evitar crear/actualizar actividades sin título, descripción, fecha o capacidad
export const activitySchema = z.object({
    title: z.string().min(1, "El título es obligatorio"),
    description: z.string().min(1, "La descripción es obligatoria"),
    date: z.string().datetime("La fecha debe ser válida"),
    totalCapacity: z.number().min(1, "La capacidad debe ser mayor a 0").max(30, "El limite de la capacidad de las salas es 30"),
});