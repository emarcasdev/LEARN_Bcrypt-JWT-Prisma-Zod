import type { NavigationGuardNext, RouteLocationNormalized } from "vue-router";
import { getToken, removeToken } from "../api/auth";

export async function authGuard(
  _to: RouteLocationNormalized,
  _from: RouteLocationNormalized,
  next: NavigationGuardNext
) {
  const token = await getToken();
  if (!token) {
    await removeToken();
    return next("/login");
  };
  return next();
}