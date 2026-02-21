import type { Reservation } from "../interfaces";

export type MyReservationsResponse = {
    reserved: Reservation[];
    attended: Reservation[];
    notAttended: Reservation[];
    cancelled: Reservation[];
}

export type ReservationByActivityResponse = {
    reservations: Reservation[];
}

export type MessageResponse = {
    message: string;
}