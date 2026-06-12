<script setup lang="ts">
import { useTodosStore } from '@/stores/todos';
import { useFiltersStore } from '@/stores/filters';
import TodoItem from './TodoItem.vue';
import EmptyState from './EmptyState.vue';
import SearchBar from './SearchBar.vue';
import { useDraggable } from 'vue-draggable-plus';
import TodoForm from './TodoForm.vue';
import { ref } from 'vue';
import type { Todo } from '@/db/types';
import type { Ref } from 'vue';
import { scheduleNotification, requestNotificationPermission } from '@/services/notifications';

const todosStore = useTodosStore();
const filtersStore = useFiltersStore();

const todoListRef = ref<HTMLElement>();

useDraggable(todoListRef, todosStore.filteredTodos as unknown as Ref<Todo[] | undefined>, {
  animation: 200,
  ghostClass: 'opacity-50',
  onEnd: () => {
    const newOrder = todosStore.filteredTodos.map(t => t.id!);
    todosStore.reorderTodos(newOrder);
  },
});

const showForm = ref(false);
const editingTodo = ref<Todo | null>(null);

async function handleAddTodo(todo: Parameters<typeof todosStore.addTodo>[0]) {
  const id = await todosStore.addTodo(todo);
  showForm.value = false;
  // Schedule notification if reminder is set
  if (todo.reminderAt) {
    await scheduleNotificationFromReminder(id, todo.title, todo.reminderAt);
  }
}

function handleEditTodo(todo: Todo) {
  editingTodo.value = todo;
  showForm.value = true;
}

async function handleUpdateTodo(todo: Parameters<typeof todosStore.updateTodo>[1]) {
  if (editingTodo.value?.id) {
    await todosStore.updateTodo(editingTodo.value.id, todo);
    // Schedule notification if reminder is set
    if (todo.reminderAt) {
      await scheduleNotificationFromReminder(editingTodo.value.id, editingTodo.value.title, todo.reminderAt);
    }
  }
  editingTodo.value = null;
  showForm.value = false;
}

async function scheduleNotificationFromReminder(todoId: number, title: string, reminderAt: Date) {
  const delayMs = new Date(reminderAt).getTime() - Date.now();
  if (delayMs <= 0) return; // Past reminder, skip
  const granted = await requestNotificationPermission();
  if (granted) {
    scheduleNotification(todoId, title, delayMs);
  }
}
</script>

<template>
  <div class="flex-grow p-6">
    <div class="flex items-center justify-between mb-6">
      <h1 class="text-2xl font-bold text-gray-900 dark:text-white">Tasks</h1>
      <div class="flex items-center gap-2">
        <button @click="showForm = true" class="px-3 py-1 text-sm rounded-md bg-blue-600 text-white">
          Add Todo
        </button>
        <button @click="filtersStore.showCompleted = !filtersStore.showCompleted" class="px-3 py-1 text-sm rounded-md bg-gray-200 dark:bg-gray-700 amoled:bg-gray-950">
          {{ filtersStore.showCompleted ? 'Hide Completed' : 'Show Completed' }}
        </button>
      </div>
    </div>

    <TodoForm :visible="showForm" :todo="editingTodo" @close="showForm = false; editingTodo = null" @save="editingTodo ? handleUpdateTodo($event) : handleAddTodo($event)" />

    <SearchBar />

    <EmptyState v-if="todosStore.filteredTodos.length === 0" type="todos" />
    <div v-else ref="todoListRef" class="space-y-3">
      <TodoItem v-for="todo in todosStore.filteredTodos" :key="todo.id" :todo="todo" @edit="handleEditTodo" />
    </div>
  </div>
</template>

<style scoped>
.sortable-ghost {
  @apply opacity-50 bg-blue-100 dark:bg-blue-900;
}
.sortable-chosen {
  @apply shadow-lg;
}
</style>
