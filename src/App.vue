<script setup lang="ts">
import { defineAsyncComponent, onMounted } from 'vue';
import { useTheme } from './composables/useTheme';
import { useTodosStore } from './stores/todos';
import { useListsStore } from './stores/lists';
import { useCategoriesStore } from './stores/categories';
import { useUiStore } from './stores/ui';
import { checkMissedNotifications } from './services/notifications';
import OfflineIndicator from './components/OfflineIndicator.vue';
import Sidebar from './components/Sidebar.vue';
import TodoList from './components/TodoList.vue';
import ThemeToggle from './components/ThemeToggle.vue';

const InstallPrompt = defineAsyncComponent(() => import('./components/InstallPrompt.vue'));

const { loadTheme } = useTheme();
const todosStore = useTodosStore();
const listsStore = useListsStore();
const categoriesStore = useCategoriesStore();
const uiStore = useUiStore();

onMounted(async () => {
  loadTheme();
  await listsStore.ensureDefaultList();
  await todosStore.loadTodos();
  await listsStore.loadLists();
  await categoriesStore.loadCategories();

  if (window.innerWidth < 768) {
    uiStore.sidebarOpen = false;
  }

  checkMissedNotifications();
});
</script>

<template>
  <OfflineIndicator />
  <div class="min-h-screen flex bg-gray-100 dark:bg-gray-900 amoled:bg-black transition-colors">
    <!-- Backdrop overlay for mobile -->
    <div v-if="uiStore.sidebarOpen" @click="uiStore.toggleSidebar" class="fixed inset-0 bg-black/50 z-20 md:hidden"></div>
    <Sidebar v-show="uiStore.sidebarOpen" class="fixed md:relative z-30" />
    <div class="flex-grow flex flex-col min-w-0">
      <div class="p-4 flex justify-between items-center">
        <button @click="uiStore.toggleSidebar" class="md:hidden p-2 text-gray-600 dark:text-gray-300">
          <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16"></path></svg>
        </button>
        <ThemeToggle />
      </div>
      <TodoList />
    </div>
    <InstallPrompt />
  </div>
</template>
