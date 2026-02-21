<style src="../../styles/auth.css"></style>

<template>
  <div class="auth-page">
    <div class="auth-card">
      <div class="auth-logo">
        <img src="../../assets/images/logotipo.png" alt="Logo Ría Coworking">
      </div>

      <h1 class="auth-title">Bienvenido a Ría Coworking</h1>
      <p class="auth-subtitle">Regístrese ahora para crear su cuenta.</p>

      <form class="auth-form" @submit.prevent="submit">
        <div class="field">
          <label class="label">Nombre</label>
          <div class="input-container">
            <User class="input-icon" :size="16" />
            <input v-model="name" class="input icon" type="text" placeholder="Nombre" @input="clearError" />
          </div>
        </div>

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

        <div class="field">
          <label class="label">Confirmar contraseña</label>
          <div class="input-container">
            <Lock class="input-icon" :size="16" />
            <input v-model="confirmPassword" class="input icon visibility" :type="showConfirmPassword ? 'text' : 'password'"
              placeholder="••••••••" @input="clearError" />
            <button class="input-visibility" type="button" @click="showConfirmPassword = !showConfirmPassword">
              <Eye v-if="!showConfirmPassword" :size="16" />
              <EyeOff v-else :size="16" />
            </button>
          </div>
        </div>

        <p v-if="success" class="success">{{ success }}</p>
        <p v-if="error" class="error">{{ error }}</p>

        <button class="btn" type="submit">Registrarse</button>
      </form>

      <button class="link" type="button" @click="router.push('/login')">
        Ya tengo cuenta
      </button>
    </div>

    <div class="footer">
      <div>© 2026 Ría Coworking. Todos los derechos reservados.</div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from "vue";
import { useRouter } from "vue-router"
import { register } from "../../api/auth";
import { User, Mail, Lock, Eye, EyeOff } from "lucide-vue-next";

// Navegación
const router = useRouter();

// Campos del formulario
const name = ref("");
const email = ref("");
const password = ref("");
const confirmPassword = ref("");
const showPassword = ref(false);
const showConfirmPassword = ref(false);
const error = ref("");
const success = ref("");

// Función para registrar al usuario
async function submit() {
  error.value = "";
  success.value = "";
  try {
    await register(name.value, email.value, password.value, confirmPassword.value);
    success.value = "Registrado. Ahora inicia sesión.";
    setTimeout(() => router.push("/login"), 500);
  } catch (e: any) {
    error.value = e.message;
  }
}

// Limpiar el error
function clearError() {
  if (error.value) {
    error.value = "";
  }
}
</script>