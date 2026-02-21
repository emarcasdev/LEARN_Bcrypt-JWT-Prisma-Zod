# Implementación de Bcrypt, JWT y Prisma
En este documento se explicará cómo se implementaron **Bcrypt**, **JsonWebToken (JWT)** y **Prisma** en nuestro proyecto de **Ría Cowork**. Para la seguridad de los datos del usuario y la gestión de la base de datos de forma más fácil.

## Implementación de Bcrypt
### ¿Qué es Bcrypt?
**Bcrypt** es una librería que nos permite hashear las contraseñas de los usuarios para así guardarlas en la base de datos de forma segura.

### Instalación de los paquetes
Para poder utilizar **bcrypt** para hashear las contraseñas, debemos instalar esta dependencia.

Para ello, ejecutamos el siguiente comando:

```bash
npm install bcrypt
```

### Uso de Bcrypt hasheando la contraseña al crear el usuario
En el endpoint de `/register`, antes de guardar el usuario en la base de datos, se hashea la contraseña con bcrypt.

```typescript
// Hashear la contraseña para guardarla protegida
const passwordHash = await bcrypt.hash(password, 10);

// Creamos el usuario y lo guardamos en la base de datos
await prisma.user.create({
    data: { name, email, password: passwordHash, role: "user" },
});
```
En el archivo `apps/backend/api/src/routes/auth.routes.ts`

### Uso de Bcrypt comprobando la contraseña al iniciar sesión
En el endpoint de `/login`, cuando el usuario intenta iniciar sesión, se comprueba que la contraseña introducida coincida con la contraseña hasheada.

```typescript
// Validar que la contraseña coincida con la contraseña hasheada
const isPasswordValid = await bcrypt.compare(password, user.password || "");

if (!isPasswordValid) {
    return res.status(401).json({ message: "Email o contraseña incorrectos" });
}
```
En el archivo `apps/backend/api/src/routes/auth.routes.ts`

## Implementación de JWT
### ¿Qué es JWT?
**JsonWebToken (JWT)** es una librería que nos permite generar un token de autenticación, después de que el usuario haya iniciado sesión.

### Instalación de los paquetes
Para poder utilizar **jsonwebtoken** para generar nuestro token de autenticación para el usuario, debemos instalar esta dependencia

Para ello, ejecutamos el siguiente comando:

```bash
npm install jsonwebtoken
```

### Generar el token al iniciar sesión
Cuando se valida la contraseña con *bcrypt* en el endpoint de `/login`, luego se genera el token y se envía el **token** y los datos del usuario.

```typescript
// Generar el token
const token = jwt.sign({ sub: user.id.toString() }, jwtSecret, {
    expiresIn: "30d",
});

// Enviar el token y los datos del usuario
res.status(200).json({ token, user: { id: user.id, name: user.name, email: user.email, role: user.role } });
```
En el archivo `apps/backend/api/src/routes/auth.routes.ts`

### Validar el token
Para la **validación del token** tenemos la función `getAuth` que obtiene la cabecera de autenticación y decodifica el token.

```typescript
const header = req.headers.authorization;

// Validar que exista el header de autorización
if (!header?.startsWith("Bearer ")) {
    return null;
}

// Obtener el token del header
const token = header.split(" ")[1];

// Decodificar el token
const decodedToken = jwt.verify(token, jwtSecret!) as JwtPayload;

// Comprobar que el usuario existe
const user = await prisma.user.findUnique({ where: { id: decodedToken.sub } });
if (!user) {
    return null;
}
```
En el archivo `apps/backend/api/src/middlewares/auth.ts`

## Implementación de Prisma
### ¿Qué es Prisma?
**Prisma** es un ORM (Object Relational Mapping) que nos simplifica la gestión de la base de datos. En este caso, se usa *MongoDB* como base de datos.

### Instalación de los paquetes
Para poder utilizar **prisma** para gestionar nuestra base de datos de una forma  más simple, debemos instalar esta dependencia.

Para ello, ejecutamos el siguiente comando:

```bash
npm install prisma
```

### Definición del esquema de la base de datos
En el archivo `schema.prisma`, definimos la configuración del cliente de **Prisma**, el motor de base de datos a utilizar que en este caso es **MongoDB** y los modelos de la base de datos.

Como ejemplo vemos la definición del modelo de `User`:

```prisma
model User {
    id           String        @id @default(auto()) @map("_id") @db.ObjectId
    name         String
    email        String        @unique
    password     String
    role         Role          @default(user)
    reservations Reservation[]

    @@map("users")
}
```
En el archivo `apps/backend/prisma/schema.prisma`

### Uso del cliente de Prisma
La instancia y la exportación del cliente de **Prisma** se realiza en el archivo `prisma.ts` 

```typescript
import { PrismaClient } from "@prisma/client";

// Exportamos la instancia de PrismaClient
export const prisma = new PrismaClient();
```
En el archivo `apps/backend/api/src/config/prisma.ts`

Esta instancia se reutiliza en todos los archivos donde se necesite realizar consultas a la base de datos.

Ejemplo de consulta:
```typescript
// Consulta para comprobar si existe una actividad
const existActivity = await prisma.activity.findUnique({ where: { id: activityId } });
```
Por ejemplo en el archivo `apps/backend/api/src/routes/reservations.routes.ts`

## Implementación de seguridad en las aplicaciones
### Seguridad en la aplicación de escritorio
En la *aplicación de escritorio* creada con **VUE + Electron**, no se guarda el token ni ningun otro dato del usuario en localStorage, los guardamos en un **archivo cifrado** en el archivo `authStore.ts`.

Rutas completas de los archivos implicados en guardar la sesión de forma segura:
* `apps/desktop/electron/authStore.ts` 
* `apps/desktop/electron/main.ts` 
* `apps/desktop/electron/preload.ts`
* `apps/frontend/src/api/auth.ts`