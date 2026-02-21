import { createRouter, createWebHashHistory } from "vue-router";
import LoginPage from "../pages/login/LoginPage.vue";
import RegisterPage from "../pages/register/RegisterPage.vue";
import ActivitiesPage from "../pages/sub-pages/activities/ActivitiesPage.vue";
import ReservationsPage from "../pages/sub-pages/reservations/ReservationsPage.vue";
import { authGuard } from "./guards";
import AppPage from "../pages/app/AppPage.vue";

const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    { path: "/", redirect: "/app/activities" },
    { path: "/login", component: LoginPage },
    { path: "/register", component: RegisterPage },
    { path: "/app", component: AppPage, beforeEnter: authGuard, children: [
      { path: "activities", component: ActivitiesPage },
      { path: "reservations", component: ReservationsPage },
    ]},
  ],
});

export default router;
