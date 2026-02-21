import express, { Request, Response } from "express";
import { connectDB } from "./config/db";
import cors from "cors";

import authRoutes from "./routes/auth.routes";
import activitiesRoutes from "./routes/activities.routes";
import reservationsRoutes from "./routes/reservations.routes";
import adminRoutes from "./routes/admin.routes";

const app = express();
app.use(express.json());
app.use(cors({ origin: process.env.FRONT_ORIGIN || "http://localhost:4200" }));

// Conexión a MongoDB
connectDB();

app.use("/api/auth", authRoutes);
app.use("/api/activities", activitiesRoutes);
app.use("/api/reservations", reservationsRoutes);
app.use("/api/admin", adminRoutes);


// Endpoint para comprobar que el servidor está funcionando
app.get("/", async (req: Request, res: Response) => {
  return res.json({
    nombre: "Ría Coworking API",
    descripcion: "API para la gestión de actividades y reservas de Ría Coworking",
    endpoints: {
      register: "POST /api/auth/register",
      login: "POST /api/auth/login",
      me: "GET /api/auth/me",
      activities: "GET /api/activities",
      createActivity: "POST /api/admin/activities",
      updateActivity: "PUT /api/admin/activities/:id",
      deleteActivity: "DELETE /api/admin/activities/:id",
      reservations: "GET /api/admin/reservations/:id",
      createReservation: "POST /api/reservations",
      cancelReservation: "DELETE /api/reservations/:id",
      myReservations: "GET /api/reservations/me",
    },
  });
});

// Arrancamos el servidor
const PORT = process.env.PORT || 5000;
app.listen(PORT, () =>
  console.log(`OK. Servidor corriendo en http://localhost:${PORT}`),
);