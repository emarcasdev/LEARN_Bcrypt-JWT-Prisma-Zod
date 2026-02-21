<style src="../../styles/auth.css"></style>

<template>
  <div class="auth-page">
    <div class="auth-card">
      <div class="auth-logo">
        <img src="../../assets/images/logotipo.png" alt="Logo Ría Coworking">
      </div>

      <h1 class="auth-title">Bienvenido a Ría Coworking</h1>
      <p class="auth-subtitle">Inicie sesión para acceder al sistema.</p>

      <form class="auth-form" @submit.prevent="submit">
        <div class="field">
          <label class="label">Correo electrónico</label>
          <div class="input-container">
            <Mail class="input-icon" :size="16" />
            <input v-model="email" class="input icon" type="email" placeholder="user@example.com" @input="clearError" />
          </div>
        </div>

        <div class="field">
          <label class="label">Contraseña</label>
          <div class="input-container">
            <Lock class="input-icon" :size="16" />
            <input v-model="password" class="input icon visibility" :type="showPassword ? 'text' : 'password'"
              placeholder="••••••••" @input="clearError" />
            <button class="input-visibility" type="button" @click="showPassword = !showPassword">
              <Eye v-if="!showPassword" :size="16" />
              <EyeOff v-else :size="16" />
            </button>
          </div>
        </div>

        <p v-if="error" class="error">{{ error }}</p>

        <button class="btn" type="submit">Iniciar sesión</button>
      </form>

      <button class="link" type="button" @click="router.push('/register')">
        Crear cuenta
      </button>
    </div>

    <div class="footer">
      <div>© 2026 Ría Coworking. Todos los derechos reservados.</div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from "vue";
import { useRouter } from "vue-router";
import { login } from "../../api/auth";
import { Mail, Lock, Eye, EyeOff } from "lucide-vue-next";

// Navegación
const router = useRouter();

// Campos del formulario
const email = ref("");
const password = ref("");
const showPassword = ref(false);
const error = ref("");

// Función para iniciar sesión
async function submit() {
  error.value = "";
  try {
    await login(email.value, password.value);
    router.push("/app/activities");
  } catch (err: any) {
    error.value = err.message;
    email.value = "";
    password.value = "";
    showPassword.value = false;
  }
}

// Limpiar el error
function clearError() {
  if (error.value) {
    error.value = "";
  }
}
</script>