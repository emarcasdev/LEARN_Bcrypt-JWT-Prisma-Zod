import { Router, Request, Response } from "express";
import { prisma } from "../config/prisma";
import { getAuth } from "../middlewares/auth";
import { createReservationSchema } from "../validators/reservation";

const router = Router();

// Endpoint para reservar una actividad [USER]
router.post("/", async (req: Request, res: Response) => {
  try {
    // Obtener el usuario usando el token
    const user = await getAuth(req);
    // Si no se puede obtener el usuario
    if (!user) {
      return res.status(401).json({ message: "No estás autenticado" });
    }

    // Validar que venga el id de la actividad para poder reservar
    const validateReservation = createReservationSchema.safeParse(req.body);
    
    // Si no pasa la validación, devolvemos el primer error
    if (!validateReservation.success) {
      return res.status(400).json({ message: validateReservation.error.issues[0].message });
    }

    // Obtener el id de la actividad
    const { activityId } = validateReservation.data;

    // Validar que la actividad existe
    const existActivity = await prisma.activity.findUnique({ where: { id: activityId } });
    if (!existActivity) {
      return res.status(404).json({ message: "No se encontró la actividad" });
    }

    // Validar que todavía haya plazas disponibles
    const occuppied = await prisma.reservation.count({
      where: {
        activityId: activityId,
        status: { in: ["reserved", "attended", "notAttended"] },
      },
    });
    if (occuppied >= existActivity.totalCapacity) {
      return res.status(409).json({ message: "No quedan plazas disponibles para esta actividad" });
    }

    // Obtener la fecha actual y la fecha de la actividad
    const now = Date.now();
    const activityTime = new Date(existActivity.date).getTime();
  
    // Validar que la actividad no haya comenzado
    if (activityTime <= now) {
      return res.status(400).json({ message: "No se pueden reservar actividades que ya han empezado o han finalizado" });
    }

    // Evitar que el usuario tenga reservas duplicadas
    const existingReservation = await prisma.reservation.findUnique({
      where: { userId_activityId: { userId: user.id, activityId } }
    });

    // Si ya tenía una reserva para esta actividad
    if (existingReservation) {
      // Si la reserva está cancelada, se vuelve a reservar
      if (existingReservation.status === "cancelled") {
        await prisma.reservation.update({
          where: {id: existingReservation.id},
          data: {status: "reserved", cancelledAt: null}
        });
        return res.status(200).json({ message: "Se ha vuelto a reservar la actividad" });
      }

      return res.status(409).json({ message: "Ya tienes una reserva para esta actividad" });
    }

    // Crear la reserva
    await prisma.reservation.create({
      data: {
        activityId: activityId,
        userId: user.id,
      },
    });

    // Notificar que se ha reservado la actividad
    res.status(200).json({ message: "Se ha reservado la actividad" });
  } catch (error) {
    res.status(500).json({ message: "Hubo un error al reservar la actividad", error });
  }
});

// Endpoint para cancelar una reserva [USER]
router.delete("/:id", async (req: Request, res: Response) => {
  try {
    // Obtener el usuario usando el token
    const user = await getAuth(req);
    // Si no se puede obtener el usuario
    if (!user) {
      return res.status(401).json({ message: "No estás autenticado" });
    }

    // Obtener el id de la reserva
    const id = String(req.params.id);

    // Obtener la reserva con la actividad
    const reservation = await prisma.reservation.findUnique({
      where: {id}, include: {activity: true},
    });
    if (!reservation) {
      return res.status(404).json({ message: "No se encontró la reserva" });
    }

    // Validar que solo el usuario pueda cancelar su reserva
    if (reservation.userId !== user.id) {
      return res.status(403).json({ message: "No tienes permiso para cancelar esta reserva" });
    }

    // Validar que la reserva tenga el estado "reserved" para poder cancelarla
    if (reservation.status !== "reserved") {
      return res.status(400).json({ message: "Solo se pueden cancelar reservas que estén reservadas" });
    }

    // Obtener la fecha actual y la fecha de la actividad
    const now = Date.now();
    const activityTime = new Date(reservation.activity.date).getTime();

    // Validar que la actividad no haya empezado
    if (activityTime <= now) {
      return res.status(400).json({ message: "No se pueden cancelar reservas de actividades que ya han empezado o han finalizado" });
    }

    // Si el usuario cancela 15 minutos antes se marca como no asistido
    const differenceTime = activityTime - now;
    const differenceMinutes = Math.floor(differenceTime / (1000 * 60));
    let newStatus: "cancelled" | "notAttended";

    if (differenceMinutes < 15) {
      newStatus = "notAttended";
    } else {
      newStatus = "cancelled";
    }
    
    // Actualizar la reserva marcandola como cancelada o no asistida
    await prisma.reservation.update({
      where: {id},
      data: {status: newStatus, cancelledAt: new Date()}
    });

    // Elegir el mensaje segun si se marcó como cancelada o no asistida
    let message: string;
    if (newStatus === "cancelled") {
      message = "Se ha cancelado la reserva correctamente"
    } else {
      message = "Al cancelar la reserva 15 minutos antes se marcó como no asistida"
    }

    // Notificar que se ha cancelado la reserva o marcado como no asistida
    res.status(200).json({ message });
  } catch (error) {
    res.status(500).json({ message: "Hubo un error al cancelar la reserva", error });
  }
});

// Endpoint ver las reservas del usuario [USER]
router.get("/me", async (req: Request, res: Response) => {
  try {
    // Obtener el usuario usando el token
    const user = await getAuth(req);
    // Si no se puede obtener el usuario
    if (!user) {
      return res.status(401).json({ message: "No estás autenticado" });
    }

    // Obtener las reservas del usuario que estén todavía reservadas
    const checkReserves = await prisma.reservation.findMany({
      where: { userId: user.id, status: "reserved"},
      include: {activity: true},
    });

    // Si la actividad ya ha comenzado, la actualizamos a asistida
    for (const reservation of checkReserves) {
      const now = Date.now();
      const activityTime = new Date(reservation.activity.date).getTime();
      if (activityTime <= now) {
        await prisma.reservation.update({
          where: {id: reservation.id},
          data: {status: "attended"}
        });
      }
    }

    // Obtener las reservas por estado
    const [reserved, attended, notAttended, cancelled] = await Promise.all([
      prisma.reservation.findMany({
        where: { userId: user.id, status: "reserved" },
        include: {activity: true},
        orderBy: {createdAt: "desc"}
      }),
      prisma.reservation.findMany({
        where: { userId: user.id, status: "attended" },
        include: {activity: true},
        orderBy: {createdAt: "desc"}
      }),
      prisma.reservation.findMany({
        where: { userId: user.id, status: "notAttended" },
        include: {activity: true},
        orderBy: {createdAt: "desc"} }),
      prisma.reservation.findMany({
        where: { userId: user.id, status: "cancelled" },
        include: {activity: true},
        orderBy: {createdAt: "desc"} }),
    ]);

    // Enviar todas las reservas clasificadas por estado
    res.status(200).json({ reserved, attended, notAttended, cancelled });
  } catch (error) {
    res.status(500).json({ message: "Hubo un error al ver tus reservas", error });
  }
});

export default router;