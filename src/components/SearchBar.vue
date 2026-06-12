<script setup lang="ts">
import { useFiltersStore } from '@/stores/filters';

const filtersStore = useFiltersStore();

const priorities = ['low', 'medium', 'high', 'urgent'];

function setPriority(priority: string | null) {
  filtersStore.selectedPriority = filtersStore.selectedPriority === priority ? null : priority;
}
</script>

<template>
  <div class="space-y-3 mb-4">
    <!-- Search Input -->
    <div class="relative">
      <input 
        v-model="filtersStore.searchQuery"
        type="text"
        placeholder="Search todos..."
        class="w-full pl-10 pr-4 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white amoled:bg-gray-950 amoled:border-gray-800"
      />
      <svg class="absolute left-3 top-2.5 h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
      </svg>
    </div>
    
    <!-- Filter Chips -->
    <div class="flex flex-wrap gap-2">
      <button 
        v-for="p in priorities" 
        :key="p"
        @click="setPriority(p)"
        :class="[
          'px-3 py-1 rounded-full text-sm capitalize transition-colors',
          filtersStore.selectedPriority === p 
            ? 'bg-blue-500 text-white' 
            : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300'
        ]"
      >
        {{ p }}
      </button>
      
      <!-- Clear Filters -->
      <button 
        v-if="filtersStore.activeFilterCount > 0"
        @click="filtersStore.clearFilters()"
        class="px-3 py-1 rounded-full text-sm bg-red-100 text-red-600 dark:bg-red-900 dark:text-red-300"
      >
        Clear ({{ filtersStore.activeFilterCount }})
      </button>
    </div>
  </div>
</template>
