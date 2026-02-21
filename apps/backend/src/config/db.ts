import dotenv from "dotenv";
import { prisma } from "./prisma";
// Cargar variables de entorno
dotenv.config();

// Conexión a MongoDB
export async function connectDB(): Promise<void> {
  try {
    await prisma.$connect();
    console.log("OK. Conectado a MongoDB");
  } catch (error) {
    console.error("Error. No se ha conectado a MongoDB:", error);
  }
}