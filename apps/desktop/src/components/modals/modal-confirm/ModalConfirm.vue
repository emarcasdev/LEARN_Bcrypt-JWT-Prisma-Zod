<style src="../../../styles/modal.css"></style>

<template>
    <Teleport to="body">
        <div v-if="open" class="overlay" @click.self="emit('cancel')">
            <div class="modal">
                <div class="modal-header">
                    <div class="modal-title">{{ title }}</div>
                </div>

                <div class="modal-body">
                    <p class="modal-message">{{ message }}</p>
                </div>

                <div class="modal-actions">
                    <button class="btn-cancel" type="button" @click="emit('cancel')">
                        No
                    </button>
                    <button class="btn-accept" type="button" @click="emit('accept')">
                        Sí
                    </button>
                </div>
            </div>
        </div>
    </Teleport>
</template>

<script setup lang="ts">
import { computed } from "vue";

// Propiedades del modal
const props = defineProps<{
    open: boolean;
    title?: string;
    message: string;
}>();

// Acciones del modal
const emit = defineEmits<{
    (event: "accept"): void;
    (event: "cancel"): void;
}>();

// Textos por defecto
const title = computed(() => props.title ?? "Confirmar");
</script>