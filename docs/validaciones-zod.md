# Validaciones con Zod
Para realizar las validaciones para nuestro proyecto de **Ría Cowork** se implemento **zod**, las validaciones opte por realizarlas en el backend, ya que el backend debe ser siempre la fuente de verdad.

## ¿Qué es Zod?
**Zod** es una librería que nos permite validar los datos de nuestro proyecto de manera sencilla y eficiente.

## Implementación en el backend
### Instalación de los paquetes
Para poder utilizar **zod** para realizar las validaciones, debemos instalarlo en nuestro backend con Express. 

Para ello, ejecutamos el siguiente comando:

```bash
npm install zod
```

### Creación de los schemas de validación
En nuestro backend, en la carpeta `src/validators` se encuentran todos los schemas de validación que hemos creado para nuestro proyecto. Pero para este documento explicativo, nos centraremos en los schemas de validación de la autenticación que se encuentran en el archivo `auth.ts`.

```typescript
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
```
En el archivo `apps/backend/api/src/validators/auth.validators.ts`

### Uso de los schemas de validación
Ahora que hemos creado los schemas de validación, vamos a ver cómo usarlos, como dijimos anteriormente, nos centraremos en la autenticación y por eso solo mostraremos los fragmentos donde usamos los schemas de validación en nuestro archivo en `src/routes/auth.ts`.

Uso del schema de **validación del registro**:
```typescript
// Validar que los datos del registro sean correctos
const validateRegister = registerSchema.safeParse(req.body);

// Si no pasa la validación, devolvemos el primer error
if (!validateRegister.success) {
    const message = validateRegister.error.issues[0].message ?? "Datos inválidos";
    return res.status(400).json({ message });
}
```
En el archivo `apps/backend/api/src/routes/auth.routes.ts`


Uso del schema de **validación del login**:
```typescript
// Validar que los datos del login sean correctos
const validateLogin = loginSchema.safeParse(req.body);

// Si no pasa la validación, devolvemos el primer error
if (!validateLogin.success) {
    const message = validateLogin.error.issues[0].message ?? "Datos inválidos";
    return res.status(400).json({ message });
}
```
En el archivo `apps/backend/api/src/routes/auth.routes.ts`