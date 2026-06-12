<script setup lang="ts">
defineProps<{
  type: 'todos' | 'lists' | 'categories';
}>();

const messages = {
  todos: {
    title: 'No todos yet',
    description: 'Create your first todo to get started!',
    icon: '📝'
  },
  lists: {
    title: 'No lists',
    description: 'Create a list to organize your todos.',
    icon: '📋'
  },
  categories: {
    title: 'No categories',
    description: 'Add categories to classify your todos.',
    icon: '🏷️'
  }
};
</script>

<template>
  <div class="flex flex-col items-center justify-center py-12 px-4 text-center">
    <div class="text-6xl mb-4">{{ messages[type].icon }}</div>
    <h3 class="text-xl font-semibold text-gray-700 dark:text-gray-300 amoled:text-gray-400 mb-2">
      {{ messages[type].title }}
    </h3>
    <p class="text-gray-500 dark:text-gray-400 max-w-sm">
      {{ messages[type].description }}
    </p>
  </div>
</template>
