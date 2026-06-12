<script setup lang="ts">
import { ref, watch } from 'vue';
import { useListsStore } from '@/stores/lists';
import { useCategoriesStore } from '@/stores/categories';
import { useFiltersStore } from '@/stores/filters';
import type { Todo } from '@/db/types';

const props = defineProps<{
  visible: boolean;
  todo?: Todo | null;
}>();

const emit = defineEmits<{
  save: [todo: Omit<Todo, 'id' | 'createdAt' | 'updatedAt'>];
  close: [];
}>();

const listsStore = useListsStore();
const categoriesStore = useCategoriesStore();
const filtersStore = useFiltersStore();

const title = ref('');
const notes = ref('');
const priority = ref<'low' | 'medium' | 'high' | 'urgent'>('medium');
const dueDate = ref('');
const listId = ref<number>(0);
const categoryId = ref<number | undefined>(undefined);
const recurringPattern = ref<Todo['recurringPattern']>(undefined);
const reminderAt = ref('');

function resetForm() {
  title.value = '';
  notes.value = '';
  priority.value = 'medium';
  dueDate.value = '';
  listId.value = filtersStore.selectedListId ?? listsStore.defaultListId ?? 1;
  categoryId.value = filtersStore.selectedCategoryId ?? undefined;
  recurringPattern.value = undefined;
  reminderAt.value = '';
}

function toDateInput(date: Date | undefined): string {
  if (!date) return '';
  return date.toISOString().split('T')[0];
}

function toDatetimeInput(date: Date | undefined): string {
  if (!date) return '';
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function fillForm(todo: Todo) {
  title.value = todo.title;
  notes.value = todo.notes || '';
  priority.value = todo.priority;
  dueDate.value = toDateInput(todo.dueDate);
  listId.value = todo.listId ?? filtersStore.selectedListId ?? listsStore.defaultListId ?? 1;
  categoryId.value = todo.categoryId ?? filtersStore.selectedCategoryId ?? undefined;
  recurringPattern.value = todo.recurringPattern;
  reminderAt.value = toDatetimeInput(todo.reminderAt);
}

function handleSubmit() {
  if (!title.value.trim()) return;
  emit('save', {
    title: title.value.trim(),
    notes: notes.value || undefined,
    priority: priority.value,
    dueDate: dueDate.value ? new Date(dueDate.value) : undefined,
    listId: listId.value,
    categoryId: categoryId.value || undefined,
    completed: false,
    order: 0,
    recurringPattern: recurringPattern.value || undefined,
    recurringInterval: undefined,
    reminderAt: reminderAt.value ? new Date(reminderAt.value) : undefined,
  });
}

watch(() => props.visible, (val) => {
  if (val) {
    if (props.todo) {
      fillForm(props.todo);
    } else {
      resetForm();
    }
  }
});

watch(() => props.todo, (val) => {
  if (val && props.visible) {
    fillForm(val);
  }
});
</script>

<template>
  <Teleport to="body">
    <div v-if="visible" class="fixed inset-0 z-50 flex items-center justify-center">
      <div class="absolute inset-0 bg-black/50" @click="emit('close')" />
      <div class="relative bg-white dark:bg-gray-800 rounded-xl shadow-2xl w-full max-w-lg mx-4 flex flex-col max-h-[90vh]">
        <div class="p-6 flex items-center justify-between">
          <h2 class="text-xl font-bold text-gray-900 dark:text-white">{{ todo ? 'Edit Task' : 'Add Task' }}</h2>
          <button @click="emit('close')" class="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 text-2xl leading-none">&times;</button>
        </div>

        <form id="todo-form" @submit.prevent="handleSubmit" class="flex-1 overflow-y-auto p-6 pt-0 space-y-4">
          <!-- Title -->
          <div>
            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Title *</label>
            <input
              v-model="title"
              type="text"
              placeholder="What needs to be done?"
              class="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
              autofocus
            />
          </div>

          <!-- Notes -->
          <div>
            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Notes</label>
            <textarea
              v-model="notes"
              rows="3"
              placeholder="Add details..."
              class="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none resize-none"
            />
          </div>

          <!-- List & Category row -->
          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">List</label>
              <select
                v-model="listId"
                class="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
              >
                <option v-for="list in listsStore.lists" :key="list.id" :value="list.id">{{ list.name }}</option>
              </select>
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Category</label>
              <select
                v-model="categoryId"
                class="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
              >
                <option :value="undefined">None</option>
                <option v-for="cat in categoriesStore.categories" :key="cat.id" :value="cat.id">{{ cat.name }}</option>
              </select>
            </div>
          </div>

          <!-- Priority & Due Date row -->
          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Priority</label>
              <select
                v-model="priority"
                class="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="urgent">Urgent</option>
              </select>
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Due Date</label>
              <input
                v-model="dueDate"
                type="date"
                class="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
              />
            </div>
          </div>

          <!-- Recurring & Reminder row -->
          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Repeat</label>
              <select
                v-model="recurringPattern"
                class="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
              >
                <option :value="undefined">None</option>
                <option value="daily">Daily</option>
                <option value="weekly">Weekly</option>
                <option value="monthly">Monthly</option>
                <option value="yearly">Yearly</option>
                <option value="weekdays">Weekdays</option>
              </select>
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Reminder</label>
              <input
                v-model="reminderAt"
                type="datetime-local"
                class="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
              />
            </div>
          </div>
        </form>

        <div class="p-4 border-t border-gray-200 dark:border-gray-700 flex justify-end gap-3">
          <button type="button" @click="emit('close')" class="px-4 py-2 text-sm rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
            Cancel
          </button>
          <button type="submit" form="todo-form" class="px-4 py-2 text-sm rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition-colors disabled:opacity-50" :disabled="!title.trim()">
            {{ todo ? 'Save Changes' : 'Add Task' }}
          </button>
        </div>
      </div>
    </div>
  </Teleport>
</template>
