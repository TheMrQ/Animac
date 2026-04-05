<!-- src/components/LibraryStats.vue -->
<template>
    <div v-if="!loading && stats" class="bg-gray-800/50 p-4 rounded-lg mb-8">
        <div class="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-7 gap-4 text-center">
            <!-- Total (Not clickable) -->
            <div class="p-2 rounded-lg bg-gray-700/50">
                <div class="text-2xl font-bold">{{ stats.total_entries || 0 }}</div>
                <div class="text-sm text-gray-400">Total</div>
            </div>

            <!-- Clickable Stat Buttons -->
            <button @click="scrollTo('favorites')"
                class="p-2 rounded-lg bg-pink-900/40 hover:bg-pink-900/60 transition-colors">
                <div class="text-2xl font-bold text-pink-400">{{ stats.favorites || 0 }}</div>
                <div class="text-sm text-pink-400/80">Favorites</div>
            </button>
            <button @click="scrollTo('watching')"
                class="p-2 rounded-lg bg-blue-900/40 hover:bg-blue-900/60 transition-colors">
                <div class="text-2xl font-bold text-blue-400">{{ stats.watching || 0 }}</div>
                <div class="text-sm text-blue-400/80">Watching</div>
            </button>
            <button @click="scrollTo('completed')"
                class="p-2 rounded-lg bg-green-900/40 hover:bg-green-900/60 transition-colors">
                <div class="text-2xl font-bold text-green-400">{{ stats.completed || 0 }}</div>
                <div class="text-sm text-green-400/80">Completed</div>
            </button>
            <button @click="scrollTo('planned')"
                class="p-2 rounded-lg bg-yellow-900/40 hover:bg-yellow-900/60 transition-colors">
                <div class="text-2xl font-bold text-yellow-400">{{ stats.planned || 0 }}</div>
                <div class="text-sm text-yellow-400/80">Planned</div>
            </button>
            <button @click="scrollTo('on_hold')"
                class="p-2 rounded-lg bg-purple-900/40 hover:bg-purple-900/60 transition-colors">
                <div class="text-2xl font-bold text-purple-400">{{ stats.on_hold || 0 }}</div>
                <div class="text-sm text-purple-400/80">On Hold</div>
            </button>
            <button @click="scrollTo('dropped')"
                class="p-2 rounded-lg bg-red-900/40 hover:bg-red-900/60 transition-colors">
                <div class="text-2xl font-bold text-red-400">{{ stats.dropped || 0 }}</div>
                <div class="text-sm text-red-400/80">Dropped</div>
            </button>
        </div>
    </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import api from '../api/apiService';

const stats = ref(null);
const loading = ref(true);

const emit = defineEmits(['scrollToSection']);

const scrollTo = (sectionId) => {
    emit('scrollToSection', sectionId);
};

onMounted(async () => {
    try {
        const response = await api.get('/library/stats');
        stats.value = response.data.data.stats;
    } catch (error) {
        console.error('Failed to fetch library stats:', error);
    } finally {
        loading.value = false;
    }
});
</script>
