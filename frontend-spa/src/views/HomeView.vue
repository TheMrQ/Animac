<!-- src/views/HomeView.vue -->
<template>
    <div class="bg-gray-900 min-h-screen">
        <!-- Hero Section -->
        <section class="hero-section text-white text-center py-40 px-4 relative overflow-hidden">
            <!-- Slideshow Background -->
            <div class="absolute inset-0 w-full h-full">
                <transition name="fade">
                    <div :key="currentWallpaper" class="wallpaper"
                        :style="{ backgroundImage: `url(${currentWallpaper})` }"></div>
                </transition>
            </div>

            <!-- Dark overlay to ensure text visibility -->
            <div class="absolute inset-0 bg-black/60 z-10"></div>

            <div class="max-w-3xl mx-auto relative z-20">
                <h1 class="text-5xl font-extrabold mb-4 animate-fade-in-down drop-shadow-lg">Welcome to Animac</h1>
                <p class="text-lg text-gray-300 mb-8 animate-fade-in-up drop-shadow-lg">Your ultimate hub to discover,
                    track, and review anime.</p>

                <!-- Search Form -->
                <form @submit.prevent="performSearch" class="relative">
                    <input type="text" v-model="searchQuery"
                        placeholder="Search for an anime (e.g., 'Naruto', 'One Piece')..."
                        class="w-full py-4 pl-6 pr-28 rounded-full bg-gray-800/80 border-2 border-gray-700 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/50 focus:outline-none text-white text-lg transition-all duration-300" />
                    <button type="submit"
                        class="absolute right-2 top-1/2 -translate-y-1/2 bg-blue-600 hover:bg-blue-700 text-white font-bold py-2.5 px-6 rounded-full transition-colors transform hover:scale-105"
                        :disabled="loading">
                        <span v-if="loading && displayMode === 'search'">...</span>
                        <span v-else>Search</span>
                    </button>
                </form>
            </div>
        </section>

        <!-- Results Section -->
        <main class="container mx-auto px-4 pb-16 pt-12">

            <!-- Filter Panel -->
            <FilterPanel />

            <!-- Title for the default view -->
            <h2 v-if="displayMode === 'popular'" class="text-3xl font-bold text-white mb-8 flex items-center">
                <svg class="h-8 w-8 mr-3 text-red-500" xmlns="http://www.w3.org/2000/svg" fill="none"
                    viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round"
                        d="M15.362 5.214A8.252 8.252 0 0112 21 8.25 8.25 0 016.038 7.048 8.287 8.287 0 009 9.6a8.983 8.983 0 013.362-6.867 8.26 8.26 0 013 2.475z" />
                    <path stroke-linecap="round" stroke-linejoin="round"
                        d="M12 18a3.75 3.75 0 00.495-7.467 5.99 5.99 0 00-1.925 3.546 5.974 5.974 0 01-2.133-1.001A3.75 3.75 0 0012 18z" />
                </svg>
                Browse Anime
            </h2>

            <!-- Loading State -->
            <div v-if="loading" class="text-center text-white py-10">
                <p>Loading...</p>
            </div>

            <!-- Error State -->
            <div v-else-if="error" class="text-center text-red-400 bg-red-900/50 p-4 rounded-lg max-w-md mx-auto">
                <p>{{ error }}</p>
            </div>

            <!-- Results Grid -->
            <div v-else-if="displayedAnime.length > 0"
                class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 md:gap-6">
                <AnimeCard v-for="anime in displayedAnime" :key="anime.mal_id" :anime="anime" />
            </div>

            <!-- No Results Message -->
            <div v-else-if="searched || displayMode === 'popular'" class="text-center text-gray-400 py-10">
                <p>No results found for the current filters.</p>
            </div>

            <!-- Load More Button -->
            <div v-if="displayMode === 'popular' && hasMore" class="text-center mt-12">
                <button @click="fetchNextPageOfPopularAnime" :disabled="loadingMore"
                    class="bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-8 rounded-full transition-colors transform hover:scale-105 disabled:bg-gray-500">
                    {{ loadingMore ? 'Loading...' : 'Load More' }}
                </button>
            </div>
        </main>
    </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, watch, computed } from 'vue';
import api from '../api/apiService';
import AnimeCard from '../components/AnimeCard.vue';
import FilterPanel from '../components/FilterPanel.vue'; // 1. Import the new component
import { useAppState } from '../composables/useAppState';
import { useFilters } from '../composables/useFilters'; // 2. Import the filters composable

const { searchQuery } = useAppState();
const { activeFilters, filtersChanged } = useFilters(); // 3. Get the shared filter state

const lastQuery = ref('');
const displayedAnime = ref([]);
const loading = ref(true);
const loadingMore = ref(false);
const error = ref('');
const searched = ref(false);
const displayMode = ref('popular');

// --- Slideshow State ---
const wallpapers = [
    new URL('../assets/wallpaper1.jpg', import.meta.url).href,
    new URL('../assets/wallpaper2.jpg', import.meta.url).href,
    new URL('../assets/wallpaper3.jpg', import.meta.url).href,
    new URL('../assets/wallpaper4.jpg', import.meta.url).href,
];
const currentWallpaperIndex = ref(0);
let slideshowInterval = null;
const currentWallpaper = computed(() => wallpapers[currentWallpaperIndex.value]);

// --- Pagination State ---
const currentPage = ref(1);
const itemsPerPage = 12;
const hasMore = ref(true);

const fetchNextPageOfPopularAnime = async () => {
    if (displayMode.value !== 'popular') return;

    if (currentPage.value === 1) {
        loading.value = true;
    } else {
        loadingMore.value = true;
    }

    try {
        // 4. Send active filters to the API
        const params = {
            limit: itemsPerPage,
            page: currentPage.value,
            ...activeFilters
        };
        // Remove null/empty filters before sending
        Object.keys(params).forEach(key => (params[key] == null || params[key] === '') && delete params[key]);

        const response = await api.get('/animes', { params });

        const animeList = response.data.data.animes || response.data.data;

        if (!Array.isArray(animeList)) {
            throw new TypeError("The API response for popular anime is not an array.");
        }

        if (animeList.length > 0) {
            displayedAnime.value.push(...animeList);
            currentPage.value++;
        }

        if (animeList.length < itemsPerPage) {
            hasMore.value = false;
        }

    } catch (err) {
        console.error("Failed to fetch popular anime:", err);
        error.value = 'Could not load anime list.';
    } finally {
        loading.value = false;
        loadingMore.value = false;
    }
};

const performSearch = async () => {
    if (!searchQuery.value.trim()) return;
    displayMode.value = 'search';
    loading.value = true;
    error.value = '';
    searched.value = true;
    lastQuery.value = searchQuery.value;
    try {
        const response = await api.get('/animes/search', { params: { query: searchQuery.value } });
        displayedAnime.value = response.data.data.animes || response.data.data;
    } catch (err) {
        if (err.response && err.response.status === 404) {
            displayedAnime.value = [];
        } else {
            console.error("Search failed:", err);
            error.value = 'An unexpected error occurred.';
        }
    } finally {
        loading.value = false;
    }
};

// 5. Watch for changes from the filter panel
watch(filtersChanged, () => {
    displayMode.value = 'popular';
    searched.value = false;
    displayedAnime.value = [];
    currentPage.value = 1;
    hasMore.value = true;
    fetchNextPageOfPopularAnime();
});

watch(searchQuery, (newQuery) => {
    if (newQuery.trim() === '' && displayMode.value === 'search') {
        displayMode.value = 'popular';
        searched.value = false;
        displayedAnime.value = [];
        currentPage.value = 1;
        hasMore.value = true;
        fetchNextPageOfPopularAnime();
    }
});

onMounted(() => {
    fetchNextPageOfPopularAnime();
    slideshowInterval = setInterval(() => {
        currentWallpaperIndex.value = (currentWallpaperIndex.value + 1) % wallpapers.length;
    }, 7000);
});

onUnmounted(() => {
    clearInterval(slideshowInterval);
});
</script>

<style scoped>
.hero-section {
    background-color: #111827;
    /* Fallback color */
    background-attachment: fixed;
}

.wallpaper {
    position: absolute;
    width: 100%;
    height: 100%;
    background-size: cover;
    background-position: center;
}

/* Vue Transition classes for the cross-fade effect */
.fade-enter-active,
.fade-leave-active {
    transition: opacity 1.5s ease;
}

.fade-enter-from,
.fade-leave-to {
    opacity: 0;
}

@keyframes fade-in-down {
    from {
        opacity: 0;
        transform: translateY(-20px);
    }

    to {
        opacity: 1;
        transform: translateY(0);
    }
}

@keyframes fade-in-up {
    from {
        opacity: 0;
        transform: translateY(20px);
    }

    to {
        opacity: 1;
        transform: translateY(0);
    }
}

.animate-fade-in-down {
    animation: fade-in-down 0.8s ease-out forwards;
}

.animate-fade-in-up {
    animation: fade-in-up 0.8s ease-out 0.3s forwards;
    opacity: 0;
    /* Start hidden */
}
</style>
