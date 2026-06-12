import { defineStore } from 'pinia';
import { ref, computed } from 'vue';

export const useFiltersStore = defineStore('filters', () => {
  const searchQuery = ref('');
  const selectedListId = ref<number | null>(null);
  const selectedCategoryId = ref<number | null>(null);
  const selectedPriority = ref<string | null>(null);
  const showCompleted = ref(true);

  const activeFilterCount = computed(() => {
    let count = 0;
    if (selectedListId.value) count++;
    if (selectedCategoryId.value) count++;
    if (selectedPriority.value) count++;
    if (!showCompleted.value) count++;
    return count;
  });

  function clearFilters() {
    searchQuery.value = '';
    selectedListId.value = null;
    selectedCategoryId.value = null;
    selectedPriority.value = null;
    showCompleted.value = true;
  }

  return { searchQuery, selectedListId, selectedCategoryId, selectedPriority, showCompleted, activeFilterCount, clearFilters };
});
