import { Router, Request, Response } from "express";
import { getAuth } from "../middlewares/auth";
import { prisma } from "../config/prisma";
import { activitySchema } from "../validators/activity";

const router = Router();

// Endpoint para crear una actividad [ADMIN]
router.post("/activities", async (req: Request, res: Response) => {
  try {
    // Obtener el usuario usando el token
    const user = await getAuth(req);
    // Si no se puede obtener el usuario
    if (!user) {
      return res.status(401).json({ message: "No estás autenticado" });
    }

    // Si el usuario no es admin, no puede crear actividades
    if (user.role !== "admin") {
      return res.status(403).json({ message: "No tienes permiso para crear actividades" });
    }

    // Validar que los datos de la actividad sean correctos
    const validateActivity = activitySchema.safeParse(req.body);

    // Si no pasa la validación, devolvemos el primer error
    if (!validateActivity.success) {
      return res.status(400).json({ message: validateActivity.error.issues[0].message });
    }

    // Obtener los datos de la actividad
    const { title, description, date, totalCapacity } = validateActivity.data;

    // Crear la actividad
    await prisma.activity.create({
      data: {
        title: title,
        description: description,
        date: new Date(date),
        totalCapacity: totalCapacity,
      },
    });
    
    // Notificar que la actividad se ha creado correctamente
    res.status(201).json({ message: "Actividad creada correctamente" });
  } catch (error) {
    res.status(500).json({ message: "Hubo un error al crear la actividad", error });
  }
});

// Endpoint para editar una actividad [ADMIN]
router.put("/activities/:id", async (req: Request, res: Response) => {
  try {
    // Obtener el usuario usando el token
    const user = await getAuth(req);
    // Si no se puede obtener el usuario
    if (!user) {
      return res.status(401).json({ message: "No estás autenticado" });
    }

    // Si el usuario no es admin, no puede editar actividades
    if (user.role !== "admin") {
      return res.status(403).json({ message: "No tienes permiso para editar actividades" });
    }

    // Validar que los datos de la actividad sean correctos
    const validateActivity = activitySchema.safeParse(req.body);

    // Si no pasa la validación, devolvemos el primer error
    if (!validateActivity.success) {
      return res.status(400).json({ message: validateActivity.error.issues[0].message });
    }

    // Obtener el id de la actividad
    const id = String(req.params.id);
    // Obtener los datos de la actividad
    const { title, description, date, totalCapacity } = validateActivity.data;

    // Validar que la actividad existe
    const existActivity = await prisma.activity.findUnique({ where: { id } });
    if (!existActivity) {
      return res.status(404).json({ message: "No se encontró la actividad" });
    }

    // Actualizar la actividad con los nuevos datos
    await prisma.activity.update({
      where: { id },
      data: {
        title: title,
        description: description,
        date: new Date(date),
        totalCapacity: totalCapacity,
      },
    });

    // Notificar que la actividad se ha actualizado correctamente
    res.status(200).json({ message: "Actividad actualizada correctamente" });
  } catch (error) {
    res.status(500).json({ message: "Hubo un error al editar la actividad", error });
  }
});

// Endpoint para eliminar una actividad
router.delete("/activities/:id", async (req: Request, res: Response) => {
  try {
    // Obtener el usuario usando el token
    const user = await getAuth(req);
    // Si no se puede obtener el usuario
    if (!user) {
      return res.status(401).json({ message: "No estás autenticado" });
    }

    // Si el usuario no es admin, no puede eliminar actividades
    if (user.role !== "admin") {
      return res.status(403).json({ message: "No tienes permiso para eliminar actividades" });
    }

    // Obtener el id de la actividad
    const id = String(req.params.id);

    // Validar que la actividad existe
    const existActivity = await prisma.activity.findUnique({ where: { id } });
    if (!existActivity) {
      return res.status(404).json({ message: "No se encontró la actividad" });
    }

    // Eliminar la actividad y todas sus reservas
    await prisma.$transaction(async (tx) => {
      await tx.reservation.deleteMany({ where: { activityId: id }});
      await tx.activity.delete({ where: { id }});
    });
    
    // Notificar que la actividad se ha eliminado correctamente
    res.status(200).json({ message: "Actividad eliminada correctamente" });
  } catch (error) {
    res.status(500).json({ message: "Hubo un error al eliminar la actividad", error });
  }
});

// Endpoint para ver las reservas [ADMIN]
router.get("/reservations/:id", async (req: Request, res: Response) => {
  try {
    // Obtener el usuario usando el token
    const user = await getAuth(req);
    // Si no se puede obtener el usuario
    if (!user) {
      return res.status(401).json({ message: "No estás autenticado" });
    }

    // Si el usuario no es admin, no puede ver las reservas de una actividad
    if (user.role !== "admin") {
      return res.status(403).json({ message: "No tienes permiso para ver todas las reservas" });
    }

    // Obtener el id de la actividad
    const id = String(req.params.id);

    // Validar que la actividad existe
    const existActivity = await prisma.activity.findUnique({ where: { id } });
    if (!existActivity) {
      return res.status(404).json({ message: "No se encontró la actividad" });
    }

    // Obtener las reservas de la actividad que estén reservadas
    const reserved = await prisma.reservation.findMany({
      where: { activityId: id, status: "reserved"},
      include: {activity: true},
    });

    // Actualizar el estado de las reservas que ya han pasado
    for (const reservation of reserved) {
      const now = Date.now();
      const activityTime = new Date(reservation.activity.date).getTime();
      if (activityTime <= now) {
        await prisma.reservation.update({
          where: {id: reservation.id},
          data: {status: "attended"}
        });
      }
    }    

    // Obtener todas las reservas de la actividad
    const reservations = await prisma.reservation.findMany({
      where: { activityId: id, status: { in: ["reserved", "attended", "notAttended"]}},
      include: {
        activity: true,
        user: { select: { id: true, name: true, email: true } },
      },
      orderBy: { createdAt: "desc" },
    });

    // Enviar los datos de las reservas
    res.status(200).json({ reservations });
  } catch (error) {
    res.status(500).json({ message: "Hubo un error al ver todas las reservas", error });
  }
});

export default router;