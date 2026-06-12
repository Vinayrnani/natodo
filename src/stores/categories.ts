import { defineStore } from 'pinia';
import { ref } from 'vue';
import { db } from '@/db/database';
import type { Category } from '@/db/types';

export const CATEGORY_COLORS = [
  '#ef4444', // red
  '#f97316', // orange
  '#eab308', // yellow
  '#22c55e', // green
  '#14b8a6', // teal
  '#3b82f6', // blue
  '#8b5cf6', // violet
  '#ec4899', // pink
  '#6b7280', // gray
  '#06b6d4', // cyan
  '#a855f7', // purple
  '#f43f5e', // rose
];

export const useCategoriesStore = defineStore('categories', () => {
  const categories = ref<Category[]>([]);
  const loading = ref(false);

  async function addCategory(name: string, color: string) {
    const maxOrder = categories.value.length > 0
      ? Math.max(...categories.value.map(c => c.order)) + 1
      : 0;

    const newCategory: Omit<Category, 'id'> = {
      name,
      color,
      order: maxOrder,
    };

    const id = await db.categories.add(newCategory as Category);
    await loadCategories();
    return id;
  }

  async function updateCategory(id: number, updates: Partial<Category>) {
    await db.categories.update(id, updates);
    await loadCategories();
  }

  async function deleteCategory(id: number) {
    // Reassign todos to "Uncategorized" (undefined categoryId)
    await db.todos.where('categoryId').equals(id).modify(todo => { todo.categoryId = undefined; });
    await db.categories.delete(id);
    await loadCategories();
  }

  async function loadCategories() {
    loading.value = true;
    categories.value = await db.categories.orderBy('order').toArray();
    loading.value = false;
  }

  async function reorderCategories(orderedIds: number[]) {
    const updates = orderedIds.map((id, index) =>
      db.categories.update(id, { order: index })
    );
    await Promise.all(updates);
    await loadCategories();
  }

  return {
    categories, loading, CATEGORY_COLORS,
    addCategory, updateCategory, deleteCategory, loadCategories, reorderCategories
  };
});
