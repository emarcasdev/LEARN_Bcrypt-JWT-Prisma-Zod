import { Router, Request, Response } from "express";
import { prisma } from "../config/prisma";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { loginSchema, registerSchema } from "../validators/auth";
import { getAuth } from "../middlewares/auth";

// Configuración de JWT
const jwtSecret: string | undefined = process.env.JWT_SECRET;
if (!jwtSecret) {
  throw new Error("Error. No se ha configurado el JWT_SECRET");
}

const router = Router();

// Endpoint para registrar un nuevo usuario
router.post("/register", async (req: Request, res: Response) => {
  try {
    // Validar que los datos del registro sean correctos
    const validateRegister = registerSchema.safeParse(req.body);

    // Si no pasa la validación, devolvemos el primer error
    if (!validateRegister.success) {
      const message = validateRegister.error.issues[0].message ?? "Datos inválidos";
      return res.status(400).json({ message });
    }

    // Validar que las contraseñas coincidan
    if (validateRegister.data.password !== validateRegister.data.confirmPassword) {
      return res.status(400).json({ message: "Las contraseñas no coinciden" });
    }

    // Obtener los datos del registro
    const { name, email, password } = validateRegister.data;

    // Validar que el email no esté registrado
    const userExists = await prisma.user.findUnique({ where: { email } });
    if (userExists) {
      return res.status(409).json({ message: "Este email ya está registrado" });
    }

    // Hashear la contraseña para guardarla protegida
    const passwordHash = await bcrypt.hash(password, 10);

    // Creamos el usuario y lo guardamos en la base de datos
    await prisma.user.create({
      data: { name, email, password: passwordHash, role: "user" },
    });

    // Notificar que se registro correctamente
    return res.status(201).json({ message: "Usuario registrado correctamente" });
  } catch (error) {
    return res.status(500).json({ message: "Hubo un error al registrar el usuario", error });
  }
});

// Endpoint para iniciar sesión
router.post("/login", async (req: Request, res: Response) => {
  try {
    // Validar que los datos del login sean correctos
    const validateLogin = loginSchema.safeParse(req.body);

    // Si no pasa la validación, devolvemos el primer error
    if (!validateLogin.success) {
      const message = validateLogin.error.issues[0].message ?? "Datos inválidos";
      return res.status(400).json({ message });
    }

    // Obtener los datos del login
    const { email, password } = validateLogin.data;

    // Validar que el email existe para poder iniciar sesión
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      return res.status(401).json({ message: "Email o contraseña incorrectos" });
    }

    // Validar que la contraseña coincida con la contraseña hasheada
    const isPasswordValid = await bcrypt.compare(password, user.password || "");
    if (!isPasswordValid) {
      return res.status(401).json({ message: "Email o contraseña incorrectos" });
    }

    // Generar el token
    const token = jwt.sign({ sub: user.id.toString() }, jwtSecret, {
      expiresIn: "30d",
    });

    // Enviar el token y los datos del usuario
    return res.status(200).json({ token, user: { id: user.id, name: user.name, email: user.email, role: user.role } });
  } catch (error) {
    return res.status(500).json({ message: "Hubo un error al iniciar sesión", error });
  }
});

// Endpoint para obtener el usuario actual
router.get("/me", async (req: Request, res: Response) => {
  try {
    // Obtener el usuario usando el token
    const user = await getAuth(req);
    // Si no se puede obtener el usuario
    if (!user) {
      return res.status(401).json({ message: "No estás autenticado" });
    }

    // Enviar los datos del usuario
    return res.status(200).json({ user });
  } catch (error) {
    return res.status(500).json({ message: "Error el token no es válido o ha expirado", error });
  }
});

export default router;