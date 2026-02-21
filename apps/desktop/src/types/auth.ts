import type { User } from "../interfaces";

export type AuthStore = {
    token: string;
    user: User;
}