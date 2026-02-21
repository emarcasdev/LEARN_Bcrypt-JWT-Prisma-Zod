<style src="./app.css"></style>

<template>
  <div class="app">
    <Sidebar :user="user" />

    <div class="content">
      <Header :user="user" />
      <main class="content-tab">
        <router-view :user="user"/>
      </main>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from "vue";
import { useRouter } from "vue-router";
import Sidebar from "../../components/layout/sidebar/Sidebar.vue";
import Header from "../../components/layout/header/Header.vue";
import type { User } from "../../interfaces";
import { me, removeToken } from "../../api/auth";

// Navegación
const router = useRouter();

// Datos del usuario
const user = ref<User>({ id: "", name: "", email: "", role: "" });

// Obtener los datos del usuario
onMounted(async () => {
  try {
    const res = await me();
    user.value = res.user;
  } catch (error) {
    console.log(error);
    await removeToken();
    router.push("/login");
  }
});
</script>