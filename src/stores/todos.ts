import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { db } from '@/db/database';
import type { Todo, Subtask } from '@/db/types';
import { useFiltersStore } from './filters';
import { handleRecurringTodoCompletion } from '@/services/recurring';

export const useTodosStore = defineStore('todos', () => {
  const todos = ref<Todo[]>([]);
  const loading = ref(false);
  const filtersStore = useFiltersStore();

  // Computed: filtered todos
  const filteredTodos = computed(() => {
    let result = [...todos.value];
    
    // Filter by list
    if (filtersStore.selectedListId) {
      result = result.filter(t => t.listId === filtersStore.selectedListId);
    }
    
    // Filter by category
    if (filtersStore.selectedCategoryId) {
      result = result.filter(t => t.categoryId === filtersStore.selectedCategoryId);
    }
    
    // Filter by priority
    if (filtersStore.selectedPriority) {
      result = result.filter(t => t.priority === filtersStore.selectedPriority);
    }
    
    // Filter by completion status
    if (!filtersStore.showCompleted) {
      result = result.filter(t => !t.completed);
    }
    
    // Search by title
    if (filtersStore.searchQuery) {
      const query = filtersStore.searchQuery.toLowerCase();
      result = result.filter(t => t.title.toLowerCase().includes(query));
    }
    
    // Sort by order
    return result.sort((a, b) => a.order - b.order);
  });

  // CRUD operations
  async function addTodo(todo: Omit<Todo, 'id' | 'createdAt' | 'updatedAt'>) {
    const newTodo: Todo = {
      ...todo,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    const id = await db.todos.add(newTodo);
    await loadTodos();
    return id;
  }

  async function updateTodo(id: number, updates: Partial<Todo>) {
    await db.todos.update(id, { ...updates, updatedAt: new Date() });
    await loadTodos();
  }

  async function deleteTodo(id: number) {
    // Delete subtasks first
    await db.subtasks.where('todoId').equals(id).delete();
    await db.todos.delete(id);
    await loadTodos();
  }

  async function toggleTodo(id: number) {
    const todo = todos.value.find(t => t.id === id);
    if (todo) {
      const completing = !todo.completed;
      await updateTodo(id, { completed: completing });
      if (completing && todo.recurringPattern) {
        await handleRecurringTodoCompletion(todo);
      }
    }
  }

  async function loadTodos() {
    loading.value = true;
    todos.value = await db.todos.toArray();
    loading.value = false;
  }

  async function reorderTodos(orderedIds: number[]) {
    const updates = orderedIds.map((id, index) => 
      db.todos.update(id, { order: index })
    );
    await Promise.all(updates);
    await loadTodos();
  }

  // Subtask operations
  async function addSubtask(todoId: number, title: string) {
    const subtasks = await db.subtasks.where('todoId').equals(todoId).toArray();
    const maxOrder = subtasks.reduce((max, s) => Math.max(max, s.order), -1);
    await db.subtasks.add({ todoId, title, completed: false, order: maxOrder + 1 });
  }

  async function updateSubtask(id: number, updates: Partial<Subtask>) {
    await db.subtasks.update(id, updates);
  }

  async function deleteSubtask(id: number) {
    await db.subtasks.delete(id);
  }

  async function toggleSubtask(id: number) {
    const subtask = await db.subtasks.get(id);
    if (subtask) {
      await db.subtasks.update(id, { completed: !subtask.completed });
    }
  }

  async function getSubtasks(todoId: number): Promise<Subtask[]> {
    return db.subtasks.where('todoId').equals(todoId).sortBy('order');
  }

  return { 
    todos, loading, filteredTodos,
    addTodo, updateTodo, deleteTodo, toggleTodo, loadTodos, reorderTodos,
    addSubtask, updateSubtask, deleteSubtask, toggleSubtask, getSubtasks
  };
});
