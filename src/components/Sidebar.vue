<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { useListsStore } from '@/stores/lists';
import { useCategoriesStore, CATEGORY_COLORS } from '@/stores/categories';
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
const newCategoryColor = ref('#ef4444');

// Edit state for lists
const editingListId = ref<number | null>(null);
const editingListName = ref('');

// Edit state for categories
const editingCategoryId = ref<number | null>(null);
const editingCategoryName = ref('');
const editingCategoryColor = ref('#ef4444');

// Delete confirm state
const deletingListId = ref<number | null>(null);
const deletingCategoryId = ref<number | null>(null);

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
  if (editingListId.value === id) return; // Don't select while editing
  filtersStore.selectedListId = id;
  filtersStore.selectedCategoryId = null; // Exclusive selection
  closeOnMobile();
}

function selectCategory(id: number | null) {
  if (editingCategoryId.value === id) return; // Don't select while editing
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
  newCategoryColor.value = '#ef4444';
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
  await categoriesStore.addCategory(name, newCategoryColor.value);
  cancelCategory();
}

// --- List edit/delete ---
function startEditList(list: { id?: number; name: string }) {
  if (!list.id) return;
  editingListId.value = list.id;
  editingListName.value = list.name;
}

async function saveEditList() {
  const id = editingListId.value;
  const name = editingListName.value.trim();
  if (!id || !name) return;
  await listsStore.updateList(id, { name });
  editingListId.value = null;
  editingListName.value = '';
}

function cancelEditList() {
  editingListId.value = null;
  editingListName.value = '';
}

function confirmDeleteList(id: number) {
  deletingListId.value = id;
}

async function executeDeleteList() {
  const id = deletingListId.value;
  if (!id) return;
  await listsStore.deleteList(id);
  deletingListId.value = null;
  // If the deleted list was selected, clear filter
  if (filtersStore.selectedListId === id) {
    filtersStore.selectedListId = null;
  }
}

function cancelDeleteList() {
  deletingListId.value = null;
}

// --- Category edit/delete ---
function startEditCategory(cat: { id?: number; name: string; color: string }) {
  if (!cat.id) return;
  editingCategoryId.value = cat.id;
  editingCategoryName.value = cat.name;
  editingCategoryColor.value = cat.color;
}

async function saveEditCategory() {
  const id = editingCategoryId.value;
  const name = editingCategoryName.value.trim();
  if (!id || !name) return;
  await categoriesStore.updateCategory(id, { name, color: editingCategoryColor.value });
  editingCategoryId.value = null;
  editingCategoryName.value = '';
  editingCategoryColor.value = '#ef4444';
}

function cancelEditCategory() {
  editingCategoryId.value = null;
  editingCategoryName.value = '';
  editingCategoryColor.value = '#ef4444';
}

function confirmDeleteCategory(id: number) {
  deletingCategoryId.value = id;
}

async function executeDeleteCategory() {
  const id = deletingCategoryId.value;
  if (!id) return;
  await categoriesStore.deleteCategory(id);
  deletingCategoryId.value = null;
  // If the deleted category was selected, clear filter
  if (filtersStore.selectedCategoryId === id) {
    filtersStore.selectedCategoryId = null;
  }
}

function cancelDeleteCategory() {
  deletingCategoryId.value = null;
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
          :class="['group flex items-center gap-1 px-3 py-2 rounded-md transition-colors', filtersStore.selectedListId === list.id ? 'bg-blue-100 dark:bg-blue-900 amoled:bg-blue-950 text-blue-700 dark:text-blue-200' : 'hover:bg-gray-200 dark:hover:bg-gray-700 amoled:hover:bg-gray-900']"
        >
          <!-- Edit mode -->
          <template v-if="editingListId === list.id">
            <input
              v-model="editingListName"
              @keyup.enter="saveEditList"
              @keyup.escape="cancelEditList"
              @click.stop
              class="flex-1 px-1 py-0.5 text-sm rounded border dark:bg-gray-700 dark:border-gray-600"
              autofocus
            />
            <button @click.stop="saveEditList" class="text-green-500 hover:text-green-700 text-xs p-0.5" title="Save">&#10003;</button>
            <button @click.stop="cancelEditList" class="text-gray-400 hover:text-gray-600 text-xs p-0.5" title="Cancel">&#10005;</button>
          </template>
          <!-- Delete confirm mode -->
          <template v-else-if="deletingListId === list.id">
            <span class="flex-1 text-sm text-red-600">Delete "{{ list.name }}"?</span>
            <button @click.stop="executeDeleteList" class="text-red-500 hover:text-red-700 text-xs p-0.5 font-bold" title="Confirm delete">&#10003;</button>
            <button @click.stop="cancelDeleteList" class="text-gray-400 hover:text-gray-600 text-xs p-0.5" title="Cancel">&#10005;</button>
          </template>
          <!-- Normal display mode -->
          <template v-else>
            <span @click="selectList(list.id!)" class="flex-1 cursor-pointer truncate">{{ list.name }}</span>
            <button @click.stop="startEditList(list)" class="opacity-0 group-hover:opacity-100 text-gray-400 hover:text-blue-500 text-xs p-0.5 transition-opacity" title="Edit list name">&#9998;</button>
            <button @click.stop="confirmDeleteList(list.id!)" class="opacity-0 group-hover:opacity-100 text-gray-400 hover:text-red-500 text-xs p-0.5 transition-opacity" title="Delete list">&#128465;</button>
          </template>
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
          :class="['group flex items-center gap-1 px-3 py-2 rounded-md transition-colors', filtersStore.selectedCategoryId === category.id ? 'bg-blue-100 dark:bg-blue-900 amoled:bg-blue-950 text-blue-700 dark:text-blue-200' : 'hover:bg-gray-200 dark:hover:bg-gray-700 amoled:hover:bg-gray-900']"
        >
          <!-- Edit mode -->
          <template v-if="editingCategoryId === category.id">
            <div class="flex items-center gap-1 flex-1">
              <input
                v-model="editingCategoryName"
                @keyup.enter="saveEditCategory"
                @keyup.escape="cancelEditCategory"
                @click.stop
                class="flex-1 px-1 py-0.5 text-sm rounded border dark:bg-gray-700 dark:border-gray-600"
                autofocus
              />
              <div class="flex gap-0.5 flex-wrap max-w-[80px]">
                <button
                  v-for="c in CATEGORY_COLORS.slice(0, 6)"
                  :key="c"
                  @click.stop="editingCategoryColor = c"
                  class="w-3 h-3 rounded-full border border-gray-300"
                  :class="{ 'ring-2 ring-offset-1': editingCategoryColor === c }"
                  :style="{ backgroundColor: c }"
                />
              </div>
            </div>
            <button @click.stop="saveEditCategory" class="text-green-500 hover:text-green-700 text-xs p-0.5" title="Save">&#10003;</button>
            <button @click.stop="cancelEditCategory" class="text-gray-400 hover:text-gray-600 text-xs p-0.5" title="Cancel">&#10005;</button>
          </template>
          <!-- Delete confirm mode -->
          <template v-else-if="deletingCategoryId === category.id">
            <span class="flex-1 text-sm text-red-600">Delete "{{ category.name }}"?</span>
            <button @click.stop="executeDeleteCategory" class="text-red-500 hover:text-red-700 text-xs p-0.5 font-bold" title="Confirm delete">&#10003;</button>
            <button @click.stop="cancelDeleteCategory" class="text-gray-400 hover:text-gray-600 text-xs p-0.5" title="Cancel">&#10005;</button>
          </template>
          <!-- Normal display mode -->
          <template v-else>
            <span @click="selectCategory(category.id!)" class="flex items-center gap-2 flex-1 cursor-pointer truncate">
              <span class="w-3 h-3 rounded-full shrink-0" :style="{ backgroundColor: category.color }"></span>
              <span class="truncate">{{ category.name }}</span>
            </span>
            <button @click.stop="startEditCategory(category)" class="opacity-0 group-hover:opacity-100 text-gray-400 hover:text-blue-500 text-xs p-0.5 transition-opacity" title="Edit category">&#9998;</button>
            <button @click.stop="confirmDeleteCategory(category.id!)" class="opacity-0 group-hover:opacity-100 text-gray-400 hover:text-red-500 text-xs p-0.5 transition-opacity" title="Delete category">&#128465;</button>
          </template>
        </li>
      </ul>
      <button v-if="!showCategoryInput" class="mt-2 text-sm text-blue-600 dark:text-blue-400 hover:underline" @click="showCategoryInput = true">+ Add Category</button>
      <div v-else class="mt-2 flex flex-col gap-2">
        <input
          v-model="newCategoryName"
          @keyup.enter="submitCategory"
          @keyup.escape="cancelCategory"
          placeholder="Category name..."
          class="w-full px-2 py-1 text-sm rounded border dark:bg-gray-700 dark:border-gray-600"
          autofocus
        />
        <div class="flex gap-1 flex-wrap">
          <button
            v-for="c in CATEGORY_COLORS"
            :key="c"
            @click="newCategoryColor = c"
            class="w-4 h-4 rounded-full border border-gray-300"
            :class="{ 'ring-2 ring-offset-1 ring-blue-500': newCategoryColor === c }"
            :style="{ backgroundColor: c }"
          />
        </div>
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
