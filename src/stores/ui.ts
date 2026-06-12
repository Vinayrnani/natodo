import { defineStore } from 'pinia';
import { ref } from 'vue';

export const useUiStore = defineStore('ui', () => {
  const sidebarOpen = ref(true);
  const currentModal = ref<string | null>(null);
  const theme = ref<'light' | 'dark' | 'amoled'>('light');

  function toggleSidebar() {
    sidebarOpen.value = !sidebarOpen.value;
  }

  function openModal(modal: string) {
    currentModal.value = modal;
  }

  function closeModal() {
    currentModal.value = null;
  }

  function setTheme(newTheme: 'light' | 'dark' | 'amoled') {
    theme.value = newTheme;
    localStorage.setItem('theme', newTheme);
  }

  function loadTheme() {
    const saved = localStorage.getItem('theme') as 'light' | 'dark' | 'amoled' | null;
    if (saved) theme.value = saved;
  }

  return { sidebarOpen, currentModal, theme, toggleSidebar, openModal, closeModal, setTheme, loadTheme };
});
