<script setup lang="ts">
import { useTheme } from '../composables/useTheme';

const { theme, cycleTheme } = useTheme();

const icons: Record<string, string> = {
  light: '☀️',
  dark: '🌙',
  amoled: '⚫'
};
</script>

<template>
  <button
    @click="cycleTheme"
    class="p-2 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
    :title="`Current theme: ${theme}`"
  >
    {{ icons[theme] }}
  </button>
</template>
