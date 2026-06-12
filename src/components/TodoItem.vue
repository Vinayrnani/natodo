<script setup lang="ts">
import { computed, ref, onMounted } from 'vue';
import type { Todo } from '@/db/types';
import { useCategoriesStore } from '@/stores/categories';
import { useTodosStore } from '@/stores/todos';
import SubtaskList from './SubtaskList.vue';
import { useSwipeGesture } from '@/composables/useSwipeGesture';
import QuickReminder from './QuickReminder.vue';

const props = defineProps<{
  todo: Todo;
}>();

const emit = defineEmits<{
  edit: [todo: Todo];
}>();

const categoriesStore = useCategoriesStore();
const todosStore = useTodosStore();
const subtaskCount = ref(0);
const showSubtasks = ref(false);
const showReminder = ref(false);
const todoItemRef = ref<HTMLElement | null>(null);

useSwipeGesture(todoItemRef, {
  onSwipeLeft: () => {
    showReminder.value = true;
  }
});

const category = computed(() => {
  return categoriesStore.categories.find(c => c.id === props.todo.categoryId);
});

onMounted(async () => {
  if (props.todo.id) {
    const subtasks = await todosStore.getSubtasks(props.todo.id);
    subtaskCount.value = subtasks.length;
  }
});

const priorityColors = {
  low: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200',
  medium: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200',
  high: 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200',
  urgent: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200',
};
</script>

<template>
  <div ref="todoItemRef" class="relative p-3 bg-white dark:bg-gray-700 amoled:bg-gray-950 rounded-lg shadow-sm border border-gray-200 dark:border-gray-600 amoled:border-gray-800">
    <div class="flex items-center gap-3">
      <input type="checkbox" :checked="todo.completed" @change="todosStore.toggleTodo(todo.id!)" class="w-5 h-5 rounded border-gray-300 text-blue-600 focus:ring-blue-500" />
      
      <div class="flex-grow cursor-pointer" @click="showSubtasks = !showSubtasks">
        <h3 :class="['font-medium truncate min-w-0', todo.completed ? 'line-through text-gray-500' : 'text-gray-900 dark:text-white amoled:text-gray-100']">{{ todo.title }}</h3>
        <div class="flex items-center gap-2 mt-1 text-xs">
          <span :class="['px-2 py-0.5 rounded-full', priorityColors[todo.priority]]">{{ todo.priority }}</span>
          <span v-if="category" class="px-2 py-0.5 rounded-full bg-gray-100 dark:bg-gray-600 amoled:bg-gray-900 text-gray-600 dark:text-gray-300">{{ category.name }}</span>
          <span v-if="todo.dueDate" class="text-gray-500 dark:text-gray-400 amoled:text-gray-500">{{ todo.dueDate.toLocaleDateString() }}</span>
          <span v-if="subtaskCount > 0" class="text-gray-500 dark:text-gray-400 amoled:text-gray-500">{{ subtaskCount }} subtasks</span>
        </div>
      </div>
      
      <div class="flex gap-2 ml-auto">
        <button @click="emit('edit', todo)" class="text-gray-400 hover:text-blue-500 text-sm" title="Edit">
          Edit
        </button>
        <button @click="todosStore.deleteTodo(todo.id!)" class="text-gray-400 hover:text-red-500 text-sm" title="Delete">
          Delete
        </button>
      </div>
    </div>
    
    <SubtaskList v-if="showSubtasks && todo.id" :todo-id="todo.id" />
    
    <QuickReminder 
      v-if="todo.id"
      :todo-id="todo.id" 
      :todo-title="todo.title" 
      :is-open="showReminder" 
      @close="showReminder = false" 
    />
  </div>
</template>
