import { z } from "zod";

// Validador para evitar crear reservas sin actividad
export const createReservationSchema = z.object({
    activityId: z.string().min(1, "La actividad es requerida"),
});