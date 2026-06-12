<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue';

const isOffline = ref(!navigator.onLine);

function handleOnline() {
  isOffline.value = false;
}

function handleOffline() {
  isOffline.value = true;
}

onMounted(() => {
  window.addEventListener('online', handleOnline);
  window.addEventListener('offline', handleOffline);
});

onUnmounted(() => {
  window.removeEventListener('online', handleOnline);
  window.removeEventListener('offline', handleOffline);
});
</script>

<template>
  <div v-if="isOffline" class="fixed top-0 left-0 right-0 bg-yellow-500 text-white text-center py-2 z-50">
    <span class="text-sm font-medium">📡 You're offline - changes will sync when reconnected</span>
  </div>
</template>
