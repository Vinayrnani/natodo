<script setup lang="ts">
import { ref, onMounted } from 'vue';

interface BeforeInstallPromptEvent extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

const deferredPrompt = ref<BeforeInstallPromptEvent | null>(null);
const showInstallButton = ref(false);
const isDismissed = localStorage.getItem('natodo-install-dismissed') === 'true';

onMounted(() => {
  if (isDismissed) return;

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt.value = e as BeforeInstallPromptEvent;
    showInstallButton.value = true;
  });

  window.addEventListener('appinstalled', () => {
    showInstallButton.value = false;
    deferredPrompt.value = null;
  });
});

async function install() {
  if (!deferredPrompt.value) return;

  deferredPrompt.value.prompt();
  const { outcome } = await deferredPrompt.value.userChoice;

  if (outcome === 'dismissed') {
    localStorage.setItem('natodo-install-dismissed', 'true');
  }

  showInstallButton.value = false;
  deferredPrompt.value = null;
}

function dismiss() {
  showInstallButton.value = false;
  localStorage.setItem('natodo-install-dismissed', 'true');
}
</script>

<template>
  <div
    v-if="showInstallButton"
    class="fixed bottom-4 left-4 right-4 md:left-auto md:right-4 md:w-80 bg-white dark:bg-gray-800 amoled:bg-gray-950 rounded-lg shadow-lg p-4 z-50"
  >
    <div class="flex items-start gap-3">
      <div class="text-2xl">📱</div>
      <div class="flex-1">
        <h4 class="font-semibold dark:text-white">Install Natodo</h4>
        <p class="text-sm text-gray-500 dark:text-gray-400">
          Add to home screen for quick access
        </p>
      </div>
    </div>
    <div class="flex gap-2 mt-3">
      <button
        @click="install"
        class="flex-1 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
      >
        Install
      </button>
      <button
        @click="dismiss"
        class="px-4 py-2 text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
      >
        Not now
      </button>
    </div>
  </div>
</template>
