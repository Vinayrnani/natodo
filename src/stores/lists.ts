import { defineStore } from 'pinia';
import { ref } from 'vue';
import { db } from '@/db/database';
import type { List } from '@/db/types';

export const useListsStore = defineStore('lists', () => {
  const lists = ref<List[]>([]);
  const loading = ref(false);
  const defaultListId = ref<number | null>(null);

  async function ensureDefaultList() {
    const count = await db.lists.count();
    if (count === 0) {
      const id = await db.lists.add({ name: 'Inbox', order: 0 });
      defaultListId.value = id;
      return id;
    }
    const first = await db.lists.orderBy('order').first();
    defaultListId.value = first?.id ?? null;
    return first?.id;
  }

  async function addList(name: string) {
    const maxOrder = lists.value.length > 0 
      ? Math.max(...lists.value.map(l => l.order)) + 1 
      : 0;
    
    const newList: Omit<List, 'id'> = {
      name,
      order: maxOrder,
    };
    
    const id = await db.lists.add(newList as List);
    await loadLists();
    return id;
  }

  async function updateList(id: number, updates: Partial<List>) {
    await db.lists.update(id, updates);
    await loadLists();
  }

  async function deleteList(id: number) {
    // Reassign todos to default list (Inbox)
    const targetId = defaultListId.value ?? 1;
    await db.todos.where('listId').equals(id).modify({ listId: targetId });
    await db.lists.delete(id);
    await loadLists();
  }

  async function loadLists() {
    loading.value = true;
    lists.value = await db.lists.orderBy('order').toArray();
    loading.value = false;
  }

  async function reorderLists(orderedIds: number[]) {
    const updates = orderedIds.map((id, index) => 
      db.lists.update(id, { order: index })
    );
    await Promise.all(updates);
    await loadLists();
  }

  return { 
    lists, loading, defaultListId,
    ensureDefaultList, addList, updateList, deleteList, loadLists, reorderLists
  };
});
