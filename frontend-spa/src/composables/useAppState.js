import { ref } from 'vue';

// This creates a reactive variable that can be imported and used by any component.
// We will use it to share the search query between the Navbar and the HomeView.
const searchQuery = ref('');

export function useAppState() {
  return {
    searchQuery,
  };
}
