import { Router, Request, Response } from "express";
import { prisma } from "../config/prisma";
import { getAuth } from "../middlewares/auth";

const router = Router();

// Endpoint para obtener todas las actividades [USER, ADMIN]
router.get("/", async (req: Request, res: Response) => {
  try {
    // Obtener el usuario usando el token
    const user = await getAuth(req);
    // Si no se puede obtener el usuario
    if (!user) {
      return res.status(401).json({ message: "No estás autenticado" });
    }

    // Obtener la fecha actual
    const now = new Date();

    // Si el usuario es admin, obtener las actividades pasadas y futuras
    if (user.role === "admin") {
      const [future, past] = await Promise.all([
        prisma.activity.findMany({
          where: { date: { gte: now } },
          orderBy: { date: "asc" }
        }),
        prisma.activity.findMany({
          where: { date: { lt: now } },
          orderBy: { date: "desc" }
        }),
      ]);

      // Enviar las actividades futuras y pasadas
      return res.status(200).json({ future, past });
    }

    // Si el usuario es user, obtener solo las actividades futuras
    const activities = await prisma.activity.findMany({
      where: { date: { gte: now } },
      orderBy: { date: "asc" },
    });

    // Enviar las actividades futuras
    return res.status(200).json({ activities });
  } catch (error) {
    return res.status(500).json({ message: "Hubo un error al obtener las actividades", error });
  }
});

export default router;