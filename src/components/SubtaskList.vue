<script setup lang="ts">
import { ref, onMounted, computed } from 'vue';
import { useTodosStore } from '@/stores/todos';
import type { Subtask } from '@/db/types';

const props = defineProps<{
  todoId: number;
}>();

const todosStore = useTodosStore();
const subtasks = ref<Subtask[]>([]);
const newSubtaskTitle = ref('');
const showAddForm = ref(false);

async function loadSubtasks() {
  subtasks.value = await todosStore.getSubtasks(props.todoId);
}

async function addSubtask() {
  if (!newSubtaskTitle.value.trim()) return;
  await todosStore.addSubtask(props.todoId, newSubtaskTitle.value.trim());
  newSubtaskTitle.value = '';
  showAddForm.value = false;
  await loadSubtasks();
}

async function toggleSubtask(id: number) {
  await todosStore.toggleSubtask(id);
  await loadSubtasks();
}

async function deleteSubtask(id: number) {
  await todosStore.deleteSubtask(id);
  await loadSubtasks();
}

onMounted(loadSubtasks);

const completedCount = computed(() => subtasks.value.filter(s => s.completed).length);
</script>

<template>
  <div class="ml-6 mt-2 border-l-2 border-gray-200 dark:border-gray-700 pl-3">
    <!-- Progress -->
    <div v-if="subtasks.length > 0" class="text-xs text-gray-500 mb-2">
      {{ completedCount }}/{{ subtasks.length }} completed
    </div>
    
    <!-- Subtask List -->
    <div v-for="subtask in subtasks" :key="subtask.id" class="flex items-center gap-2 py-1">
      <input 
        type="checkbox" 
        :checked="subtask.completed"
        @change="toggleSubtask(subtask.id!)"
        class="h-4 w-4 rounded"
      />
      <span :class="{ 'line-through text-gray-400': subtask.completed }" class="flex-1 text-sm">
        {{ subtask.title }}
      </span>
      <button @click="deleteSubtask(subtask.id!)" class="text-red-500 hover:text-red-700 text-xs">✕</button>
    </div>
    
    <!-- Add Subtask -->
    <div v-if="showAddForm" class="flex gap-2 mt-2">
      <input 
        v-model="newSubtaskTitle"
        @keyup.enter="addSubtask"
        placeholder="Subtask title..."
        class="flex-1 px-2 py-1 text-sm border rounded dark:bg-gray-700 dark:border-gray-600 dark:text-white amoled:bg-gray-950 amoled:border-gray-800"
      />
      <button @click="addSubtask" class="text-blue-500 text-sm">Add</button>
      <button @click="showAddForm = false" class="text-gray-500 text-sm">Cancel</button>
    </div>
    <button v-else @click="showAddForm = true" class="text-blue-500 text-sm mt-2 hover:underline">
      + Add subtask
    </button>
  </div>
</template>
