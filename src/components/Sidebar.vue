<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { useListsStore } from '@/stores/lists';
import { useCategoriesStore } from '@/stores/categories';
import { useFiltersStore } from '@/stores/filters';
import { useUiStore } from '@/stores/ui';
import { exportToJSON, exportToCSV } from '@/services/export';
import NotificationSettings from './NotificationSettings.vue';

const listsStore = useListsStore();
const categoriesStore = useCategoriesStore();
const filtersStore = useFiltersStore();
const uiStore = useUiStore();

const showListInput = ref(false);
const showCategoryInput = ref(false);
const newListName = ref('');
const newCategoryName = ref('');

onMounted(() => {
  listsStore.loadLists();
  categoriesStore.loadCategories();
});

function closeOnMobile() {
  if (window.innerWidth < 768) {
    uiStore.sidebarOpen = false;
  }
}

function selectList(id: number | null) {
  filtersStore.selectedListId = id;
  filtersStore.selectedCategoryId = null; // Exclusive selection
  closeOnMobile();
}

function selectCategory(id: number | null) {
  filtersStore.selectedCategoryId = id;
  filtersStore.selectedListId = null; // Exclusive selection
  closeOnMobile();
}

function cancelList() {
  showListInput.value = false;
  newListName.value = '';
}

function cancelCategory() {
  showCategoryInput.value = false;
  newCategoryName.value = '';
}

async function submitList() {
  const name = newListName.value.trim();
  if (!name) return;
  await listsStore.addList(name);
  cancelList();
}

async function submitCategory() {
  const name = newCategoryName.value.trim();
  if (!name) return;
  await categoriesStore.addCategory(name, '#ef4444');
  cancelCategory();
}
</script>

<template>
  <aside class="w-64 bg-gray-50 dark:bg-gray-800 amoled:bg-black h-screen md:h-full p-4 flex flex-col gap-6 overflow-y-auto">
    <section>
      <h2 class="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">Lists</h2>
      <ul class="space-y-1">
        <li 
          v-for="list in listsStore.lists" 
          :key="list.id!"
          @click="selectList(list.id!)"
          :class="['cursor-pointer px-3 py-2 rounded-md transition-colors', filtersStore.selectedListId === list.id ? 'bg-blue-100 dark:bg-blue-900 amoled:bg-blue-950 text-blue-700 dark:text-blue-200' : 'hover:bg-gray-200 dark:hover:bg-gray-700 amoled:hover:bg-gray-900']"
        >
          {{ list.name }}
        </li>
      </ul>
      <button v-if="!showListInput" class="mt-2 text-sm text-blue-600 dark:text-blue-400 hover:underline" @click="showListInput = true">+ Add List</button>
      <div v-else class="mt-2 flex items-center gap-2">
        <input
          v-model="newListName"
          @keyup.enter="submitList"
          @keyup.escape="cancelList"
          placeholder="List name..."
          class="flex-1 px-2 py-1 text-sm rounded border dark:bg-gray-700 dark:border-gray-600"
          autofocus
        />
      </div>
    </section>

    <section>
      <h2 class="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">Categories</h2>
      <ul class="space-y-1">
        <li 
          v-for="category in categoriesStore.categories" 
          :key="category.id!"
          @click="selectCategory(category.id!)"
          :class="['cursor-pointer px-3 py-2 rounded-md transition-colors flex items-center gap-2', filtersStore.selectedCategoryId === category.id ? 'bg-blue-100 dark:bg-blue-900 amoled:bg-blue-950 text-blue-700 dark:text-blue-200' : 'hover:bg-gray-200 dark:hover:bg-gray-700 amoled:hover:bg-gray-900']"
        >
          <span class="w-3 h-3 rounded-full" :style="{ backgroundColor: category.color }"></span>
          {{ category.name }}
        </li>
      </ul>
      <button v-if="!showCategoryInput" class="mt-2 text-sm text-blue-600 dark:text-blue-400 hover:underline" @click="showCategoryInput = true">+ Add Category</button>
      <div v-else class="mt-2 flex items-center gap-2">
        <input
          v-model="newCategoryName"
          @keyup.enter="submitCategory"
          @keyup.escape="cancelCategory"
          placeholder="Category name..."
          class="flex-1 px-2 py-1 text-sm rounded border dark:bg-gray-700 dark:border-gray-600"
          autofocus
        />
      </div>
    </section>
    <section>
      <h2 class="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">Export</h2>
      <div class="flex flex-col gap-2">
        <button
          @click="exportToJSON()"
          class="px-3 py-2 text-sm bg-blue-600 hover:bg-blue-700 text-white rounded-md transition-colors"
        >
          Export JSON
        </button>
        <button
          @click="exportToCSV()"
          class="px-3 py-2 text-sm bg-green-600 hover:bg-green-700 text-white rounded-md transition-colors"
        >
          Export CSV
        </button>
      </div>
    </section>
    <NotificationSettings class="mt-auto" />
  </aside>
</template>
