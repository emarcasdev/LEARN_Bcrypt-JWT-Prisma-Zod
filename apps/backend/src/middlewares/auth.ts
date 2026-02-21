import { Request } from "express";
import { prisma } from "../config/prisma";
import jwt, { JwtPayload } from "jsonwebtoken";
import { User } from "../types";

// Configuración de JWT
const jwtSecret: string | undefined = process.env.JWT_SECRET;
if (!jwtSecret) {
  throw new Error("Error. No se ha configurado el JWT_SECRET");
}

// Función para validar el token y obtener el usuario
export async function getAuth(req: Request): Promise<User | null> {
  try {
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

    // Enviar los datos del usuario
    return { id: user.id.toString(), name: user.name, email: user.email, role: user.role };
  } catch (error) {
    console.error("Error al obtener el usuario: ", error);
    return null;
  }
}