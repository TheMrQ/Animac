// src/composables/useFilters.js
import { reactive, ref } from 'vue';

// A reactive object to hold all the filter values.
// This can be shared between the filter panel and the home page.
const activeFilters = reactive({
  genre: null,
  theme: null,
  demographic: null,
  status: null,
  season: null,
  year: null,
  studio: null,
  sort_by: 'popularity', // Default sort
  sort_order: 'asc',     // Default order
});

// A ref to trigger re-fetching of data when filters are applied.
const filtersChanged = ref(false);

export function useFilters() {

  const applyFilters = () => {
    // This toggles the ref, which will trigger a watcher on the HomeView
    filtersChanged.value = !filtersChanged.value;
  };

  const resetFilters = () => {
    activeFilters.genre = null;
    activeFilters.theme = null;
    activeFilters.demographic = null;
    activeFilters.status = null;
    activeFilters.season = null;
    activeFilters.year = null;
    activeFilters.studio = null;
    activeFilters.sort_by = 'popularity';
    activeFilters.sort_order = 'asc';
    applyFilters(); // Re-fetch with default filters
  };

  return {
    activeFilters,
    filtersChanged,
    applyFilters,
    resetFilters,
  };
}
