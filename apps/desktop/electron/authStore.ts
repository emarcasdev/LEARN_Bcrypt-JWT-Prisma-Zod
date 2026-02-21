import { app, safeStorage } from "electron";
import fs from "node:fs/promises";
import path from "node:path";
import type { AuthStore } from "../src/types/auth";

type FilePayload = { v: 1; enc: true; data: string };

// Ruta del archivo de autenticación
const authFile = path.join(app.getPath("userData"), "auth.json");

// Guardar la autenticación
export async function saveAuth(auth: AuthStore) {
    // Verificamos que se pueden cifrar los datos
    if (!safeStorage.isEncryptionAvailable()) {
        throw new Error("No se pueden cifrar los datos");
    }

    // Convertimos el AuthStore a JSON
    const json = JSON.stringify(auth);
    // Ciframos el JSON
    const encrypted = safeStorage.encryptString(json);
    // Creamos el payload para guardarlo en el archivo
    const payload: FilePayload = { v: 1, enc: true, data: encrypted.toString("base64") };
    // Lo guardamos en el archivo
    await fs.writeFile(authFile, JSON.stringify(payload), "utf-8");
}

// Obtener la autenticación
export async function getAuth(): Promise<AuthStore | null> {
    try {
        // Leemos el archivo de autenticación
        const file = await fs.readFile(authFile, "utf-8");
        // Convertimos el archivo a JSON
        const payload = JSON.parse(file) as FilePayload;

        // Verificamos que el payload sea válido
        if (payload.v !== 1 || payload.enc !== true) {
            return null;
        }
        // Verificamos que se pueda descifrar
        if (!safeStorage.isEncryptionAvailable()) {
            return null;
        }

        // Convertimos el payload a Buffer
        const encryptedBuf = Buffer.from(payload.data, "base64");
        // Desciframos a JSON
        const decryptedJson = safeStorage.decryptString(encryptedBuf);
        // Devolvemos los datos de la autenticación
        return JSON.parse(decryptedJson) as AuthStore;
    } catch {
        return null;
    }
}

// Eliminar la autenticación
export async function removeAuth() {
    try {
        // Eliminar el archivo de autenticación
        await fs.unlink(authFile);
    } catch {
        return;
    }
}