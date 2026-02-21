<style src="./sidebar.css"></style>


<template>
    <aside class="sidebar">
        <div class="sidebar-header">
            <div class="logo">
                <img src="../../../assets//images/logotipo.png" alt="Logo">
            </div>
        </div>

        <nav class="nav">
            <ul class="nav-list">
                <li>
                    <router-link to="/app/activities" class="nav-tab" :class="{ 'active': router.currentRoute.value.path === '/app/activities' }">
                        <i class="fa-solid fa-table"></i>
                        <span>Actividades</span>
                    </router-link>
                </li>
                <li v-if="user?.role === 'user'">
                    <router-link to="/app/reservations" class="nav-tab" :class="{ 'active': router.currentRoute.value.path === '/app/reservations' }">
                        <i class="fa-solid fa-calendar"></i>
                        <span>Mis Reservas</span>
                    </router-link>
                </li>
            </ul>
        </nav>

        <footer class="footer">
            <button class="btn-logout" @click="openConfirm">
                <i class="fa-solid fa-right-from-bracket"></i>
                <span>Cerrar Sesión</span>
            </button>
        </footer>

        <ModalConfirm
            :open="modalConfirm"
            title="Cerrar sesión"
            message="¿Estás seguro de que quieres cerrar sesión?"
            @accept="confirmLogout"
            @cancel="modalConfirm = false"
        />

        <ModalMessage
            :open="modalMessage"
            title="Sesión cerrada"
            message="Has cerrado sesión correctamente"
            @accept="logout"
        />
    </aside>
</template>

<script setup lang="ts">
import { ref } from "vue";
import { useRouter } from "vue-router";
import { removeToken } from "../../../api/auth";
import type { User } from "../../../interfaces";
import ModalConfirm from "../../modals/modal-confirm/ModalConfirm.vue";
import ModalMessage from "../../modals/modal-message/ModalMessage.vue";

// Navegación
const router = useRouter();

// Datos del usuario
const props = defineProps<{ user: User }>();

// Modales para cerrar sesión
const modalConfirm = ref(false);
const modalMessage = ref(false);

// Mostrar modal de confirmación
function openConfirm() {
    modalConfirm.value = true;
}

// Mostrar mensaje de que se ha cerrado sesión
function confirmLogout() {
    modalConfirm.value = false;
    modalMessage.value = true;
}

// Cerrar sesión
async function logout() {
    modalMessage.value = false;
    await removeToken();
    router.push("/login");
}
</script>