import type { Activity } from "../interfaces";

export type ActivitiesResponse =
  | { future: Activity[]; past: Activity[] }
  | { activities: Activity[] };

export type MessageResponse = {
    message: string;
}