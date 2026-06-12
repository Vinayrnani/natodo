<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { requestNotificationPermission } from '@/services/notifications';

const permissionStatus = ref<NotificationPermission>('default');
const showRequestDialog = ref(false);

onMounted(() => {
  if ('Notification' in window) {
    permissionStatus.value = Notification.permission;
  }
});

async function requestPermission() {
  const granted = await requestNotificationPermission();
  permissionStatus.value = granted ? 'granted' : 'denied';
  showRequestDialog.value = false;
}

function openSettings() {
  if (permissionStatus.value === 'denied') {
    // Can't request again - show instructions
    showRequestDialog.value = true;
  } else {
    requestPermission();
  }
}
</script>

<template>
  <div class="p-4 border-t dark:border-gray-700">
    <h3 class="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Notifications</h3>
    
    <!-- Status indicator -->
    <div class="flex items-center gap-2 text-sm">
      <span :class="{
        'text-green-500': permissionStatus === 'granted',
        'text-red-500': permissionStatus === 'denied',
        'text-yellow-500': permissionStatus === 'default'
      }">
        {{ permissionStatus === 'granted' ? '✓ Enabled' : 
           permissionStatus === 'denied' ? '✕ Disabled' : '? Not set' }}
      </span>
    </div>
    
    <!-- Enable button -->
    <button 
      v-if="permissionStatus !== 'granted'"
      @click="openSettings"
      class="mt-2 px-3 py-1 text-sm bg-blue-500 text-white rounded hover:bg-blue-600"
    >
      Enable Notifications
    </button>
    
    <!-- Denied warning -->
    <div v-if="permissionStatus === 'denied'" class="mt-2 p-2 bg-yellow-100 dark:bg-yellow-900 amoled:bg-yellow-950 rounded text-sm text-yellow-800 dark:text-yellow-200">
      Notifications are blocked. Please enable them in your browser settings.
    </div>
    
    <!-- Instructions dialog -->
    <div v-if="showRequestDialog" class="fixed inset-0 z-50 flex items-center justify-center bg-black/50" @click.self="showRequestDialog = false">
      <div class="bg-white dark:bg-gray-800 amoled:bg-gray-950 rounded-lg p-6 max-w-sm mx-4">
        <h4 class="font-bold mb-2">Enable Notifications</h4>
        <p class="text-sm text-gray-600 dark:text-gray-400 mb-4">
          To enable notifications, click the lock icon in your browser's address bar and allow notifications for this site.
        </p>
        <button @click="showRequestDialog = false" class="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600">
          Got it
        </button>
      </div>
    </div>
  </div>
</template>
