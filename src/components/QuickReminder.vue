<script setup lang="ts">
import { ref } from 'vue';
import { scheduleNotification, requestNotificationPermission } from '@/services/notifications';
import { useTodosStore } from '@/stores/todos';

const props = defineProps<{
  todoId: number;
  todoTitle: string;
  isOpen: boolean;
}>();

const emit = defineEmits<{
  close: [];
}>();

const todosStore = useTodosStore();
const toastMessage = ref('');
const showToast = ref(false);

const timeOptions = [
  { label: '30 minutes', ms: 30 * 60 * 1000 },
  { label: '1 hour', ms: 60 * 60 * 1000 },
  { label: '2 hours', ms: 2 * 60 * 60 * 1000 },
  { label: '6 hours', ms: 6 * 60 * 60 * 1000 },
  { label: 'Next day', ms: 24 * 60 * 60 * 1000 },
];

async function setReminder(delayMs: number) {
  const granted = await requestNotificationPermission();
  if (!granted) {
    toastMessage.value = 'Notification permission required';
    showToast.value = true;
    setTimeout(() => showToast.value = false, 3000);
    return;
  }
  
  // Schedule notification
  scheduleNotification(props.todoId, props.todoTitle, delayMs);
  
  // Update todo with reminder time
  await todosStore.updateTodo(props.todoId, {
    reminderAt: new Date(Date.now() + delayMs)
  });
  
  toastMessage.value = 'Reminder set!';
  showToast.value = true;
  setTimeout(() => {
    showToast.value = false;
    emit('close');
  }, 1500);
}
</script>

<template>
  <div v-if="isOpen" class="absolute right-0 top-0 z-20 bg-white dark:bg-gray-800 amoled:bg-gray-950 rounded-lg shadow-lg p-3 min-w-[180px]">
    <div class="text-xs text-gray-500 mb-2 font-medium">Remind me in:</div>
    <button 
      v-for="option in timeOptions" 
      :key="option.ms"
      @click="setReminder(option.ms)"
      class="block w-full text-left px-3 py-2 text-sm hover:bg-gray-100 dark:hover:bg-gray-700 amoled:hover:bg-gray-900 rounded transition-colors"
    >
      {{ option.label }}
    </button>
  </div>
  
  <!-- Toast -->
  <div v-if="showToast" class="fixed bottom-4 right-4 bg-green-500 text-white px-4 py-2 rounded-lg shadow-lg z-50">
    {{ toastMessage }}
  </div>
</template>
