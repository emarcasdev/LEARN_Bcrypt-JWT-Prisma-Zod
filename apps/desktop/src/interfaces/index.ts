// Interface para el usuario
export interface User {
    id: string;
    name: string;
    email: string;
    role: string;
}

// Interface para la actividad
export interface Activity {
    id: string;
    title: string;
    description: string;
    date: string;
    totalCapacity: number;
}

// Interface para la reserva
export interface Reservation {
    id: string;
    status: "reserved" | "cancelled" | "notAttended" | "attended";
    activityId: string;
    userId: string;
    activity: Activity;
    user: User;
    createdAt: string;
    cancelledAt?: string | null;
}