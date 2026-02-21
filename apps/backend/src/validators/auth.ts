import { z } from "zod";

// Validador la contraseña sea segura
export const passwordSchema = z.string()
    .min(8, "La contraseña debe tener al menos 8 caracteres")
    .max(100, "La contraseña debe tener menos de 100 caracteres")
    .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[$@$!%*?&])[A-Za-z\d$@$!%*?&]{8,100}$/,
        "La contraseña debe contener al menos una letra minúscula, una letra mayúscula, un número y un carácter especial");

// Validador del registro
export const registerSchema = z.object({
    name: z.string().min(2, "El nombre debe tener al menos 2 caracteres").max(80, "El nombre debe tener menos de 80 caracteres"),
    email: z.string().email("El email debe ser válido"),
    password: passwordSchema,
    confirmPassword: passwordSchema
});

// Validador del login
export const loginSchema = z.object({
    email: z.string().email("El email debe ser válido"),
    password: z.string().min(1, "La contraseña es obligatoria")
});