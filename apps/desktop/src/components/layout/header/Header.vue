<style src="./header.css"></style>

<template>
    <header class="header">
        <div class="left">
            <div class="title" v-if="user?.role === 'admin'">
                Panel de Administración
            </div>
            <div class="title" v-else>
                Área de Usuario
            </div>
        </div>
        <div class="right">
            <div class="user">
                <img src="../../../assets//images/profile.png" alt="Avatar">
                <span>{{ user?.name }}</span>
            </div>
        </div>
    </header>
</template>

<script setup lang="ts">
import type { User } from "../../../interfaces";

// Datos del usuario
const props = defineProps<{ user: User }>();
</script>