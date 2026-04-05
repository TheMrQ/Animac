<!-- src/views/LibraryView.vue -->
<template>
    <div class="bg-gray-900 min-h-screen text-white p-4 sm:p-8">
        <div class="max-w-7xl mx-auto">
            <h1 class="text-4xl font-bold mb-8 border-b border-gray-700 pb-4">My Anime Library</h1>

            <LibraryStats @scrollToSection="handleScrollToSection" />

            <!-- Loading State -->
            <div v-if="loading" class="text-center py-10">
                <p>Loading your library...</p>
            </div>

            <!-- Error State -->
            <div v-else-if="error" class="text-center text-red-400 bg-red-900/50 p-4 rounded-lg">
                <p>{{ error }}</p>
            </div>

            <!-- Empty State -->
            <div v-else-if="!libraryItems.length" class="text-center py-20 bg-gray-800 rounded-lg">
                <h2 class="text-2xl font-semibold mb-2">Your Library is Empty</h2>
                <p class="text-gray-400">Search for an anime and add it to your library to get started.</p>
            </div>

            <!-- Library Content -->
            <div v-else class="space-y-12">
                <!-- Favorites Section -->
                <section v-if="favorites.length" id="favorites">
                    <h2 class="text-2xl font-semibold mb-4 text-pink-400 flex items-center">
                        <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6 mr-2" viewBox="0 0 20 20"
                            fill="currentColor">
                            <path fill-rule="evenodd"
                                d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z"
                                clip-rule="evenodd" />
                        </svg>
                        Favorites
                    </h2>
                    <div
                        class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 md:gap-6">
                        <AnimeCard v-for="item in favorites" :key="item.mal_id" :anime="item" />
                    </div>
                </section>

                <!-- Watching Section -->
                <section v-if="watching.length" id="watching">
                    <h2 class="text-2xl font-semibold mb-4 text-blue-400 flex items-center">
                        <svg class="h-6 w-6 mr-2" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"
                            stroke-width="1.5" stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round"
                                d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" />
                            <path stroke-linecap="round" stroke-linejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                        </svg>
                        Watching
                    </h2>
                    <div
                        class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 md:gap-6">
                        <AnimeCard v-for="item in watching" :key="item.mal_id" :anime="item" />
                    </div>
                </section>

                <!-- Completed Section -->
                <section v-if="completed.length" id="completed">
                    <h2 class="text-2xl font-semibold mb-4 text-green-400 flex items-center">
                        <svg class="h-6 w-6 mr-2" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"
                            stroke-width="1.5" stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round"
                                d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        Completed
                    </h2>
                    <div
                        class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 md:gap-6">
                        <AnimeCard v-for="item in completed" :key="item.mal_id" :anime="item" />
                    </div>
                </section>

                <!-- Planned Section -->
                <section v-if="planned.length" id="planned">
                    <h2 class="text-2xl font-semibold mb-4 text-yellow-400 flex items-center">
                        <svg class="h-6 w-6 mr-2" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"
                            stroke-width="1.5" stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round"
                                d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0h18M-4.5 12h22.5" />
                        </svg>
                        Planned
                    </h2>
                    <div
                        class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 md:gap-6">
                        <AnimeCard v-for="item in planned" :key="item.mal_id" :anime="item" />
                    </div>
                </section>

                <!-- On Hold Section -->
                <section v-if="onHold.length" id="on_hold">
                    <h2 class="text-2xl font-semibold mb-4 text-purple-400 flex items-center">
                        <svg class="h-6 w-6 mr-2" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"
                            stroke-width="1.5" stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round"
                                d="M14.25 9v6m-4.5 0V9M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        On Hold
                    </h2>
                    <div
                        class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 md:gap-6">
                        <AnimeCard v-for="item in onHold" :key="item.mal_id" :anime="item" />
                    </div>
                </section>

                <!-- Dropped Section -->
                <section v-if="dropped.length" id="dropped">
                    <h2 class="text-2xl font-semibold mb-4 text-red-400 flex items-center">
                        <svg class="h-6 w-6 mr-2" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"
                            stroke-width="1.5" stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round"
                                d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" />
                        </svg>
                        Dropped
                    </h2>
                    <div
                        class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 md:gap-6">
                        <AnimeCard v-for="item in dropped" :key="item.mal_id" :anime="item" />
                    </div>
                </section>
            </div>
        </div>
    </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue';
import api from '../api/apiService';
import AnimeCard from '../components/AnimeCard.vue';
import LibraryStats from '../components/LibraryStats.vue';

const libraryItems = ref([]);
const loading = ref(true);
const error = ref('');

const handleScrollToSection = (sectionId) => {
    const element = document.getElementById(sectionId);
    if (element) {
        // The height of the sticky navbar (h-16 = 64px) plus some extra padding (16px)
        const navbarHeight = 80;
        const elementPosition = element.getBoundingClientRect().top;
        const offsetPosition = elementPosition + window.pageYOffset - navbarHeight;

        window.scrollTo({
            top: offsetPosition,
            behavior: "smooth"
        });
    }
};

onMounted(async () => {
    try {
        const response = await api.get('/library');
        const libraryList = response.data.data.library;

        if (!Array.isArray(libraryList)) {
            throw new TypeError("The API response for the library is not an array.");
        }

        libraryItems.value = libraryList;

    } catch (err) {
        console.error('Failed to fetch library:', err);
        error.value = 'Could not load your library. Please try logging in again.';
    } finally {
        loading.value = false;
    }
});

const favorites = computed(() =>
    libraryItems.value.filter(item => item.is_favorite)
);
const watching = computed(() =>
    libraryItems.value.filter(item => item.status === 'watching')
);
const completed = computed(() =>
    libraryItems.value.filter(item => item.status === 'completed')
);
const planned = computed(() =>
    libraryItems.value.filter(item => item.status === 'planned')
);
const onHold = computed(() =>
    libraryItems.value.filter(item => item.status === 'on_hold')
);
const dropped = computed(() =>
    libraryItems.value.filter(item => item.status === 'dropped')
);
</script>
