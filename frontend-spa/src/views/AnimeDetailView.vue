<!-- src/views/AnimeDetailView.vue -->
<template>
    <!-- ... your template remains exactly the same ... -->
    <div class="bg-gray-900 text-white min-h-screen p-4 sm:p-8">
        <!-- Loading State -->
        <div v-if="loading" class="flex justify-center items-center h-screen">
            <p class="text-xl">Loading...</p>
        </div>

        <!-- Error State -->
        <div v-else-if="error" class="flex justify-center items-center h-screen">
            <p class="text-xl text-red-500">{{ error }}</p>
        </div>

        <!-- Content -->
        <div v-else-if="anime" class="max-w-6xl mx-auto">
            <!-- Header: Title & Your Rating/Favorite -->
            <div class="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6">
                <div class="flex items-center space-x-4">
                    <h1 class="text-4xl lg:text-5xl font-bold text-white mb-2 sm:mb-0">{{ anime.title }}</h1>
                    <!-- Favorite Badge -->
                    <div v-if="userLibraryEntry && userLibraryEntry.is_favorite"
                        class="flex items-center bg-pink-500 text-white px-3 py-1 rounded-full text-sm font-bold">
                        <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 mr-1" viewBox="0 0 20 20"
                            fill="currentColor">
                            <path fill-rule="evenodd"
                                d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z"
                                clip-rule="evenodd" />
                        </svg>
                        <span>Favorite</span>
                    </div>
                </div>
                <div v-if="userLibraryEntry && userLibraryEntry.personal_rating"
                    class="flex items-center bg-green-600 text-white px-4 py-2 rounded-lg text-2xl font-bold mt-4 sm:mt-0"
                    title="Your Rating">
                    <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6 mr-2" viewBox="0 0 20 20"
                        fill="currentColor">
                        <path fill-rule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z"
                            clip-rule="evenodd" />
                    </svg>
                    {{ Number(userLibraryEntry.personal_rating).toFixed(1) }}
                </div>
            </div>

            <!-- Main Grid -->
            <div class="grid grid-cols-1 md:grid-cols-4 gap-8">
                <!-- Left Column: Image & Info -->
                <aside class="md:col-span-1">
                    <img :src="anime.cover_image" :alt="`Cover for ${anime.title}`"
                        class="w-full h-auto object-cover rounded-lg shadow-lg mb-6" @error="onImageError" />
                    <div class="flex flex-wrap gap-2">
                        <button @click="handleTagClick('status', anime.status)"
                            class="bg-gray-800 rounded-lg px-3 py-1 text-sm text-gray-300 hover:bg-blue-600 transition-colors text-left">
                            <strong class="font-semibold text-gray-100">Status:</strong> {{ anime.status || 'N/A' }}
                        </button>
                        <div class="bg-gray-800 rounded-lg px-3 py-1 text-sm text-gray-300"><strong
                                class="font-semibold text-gray-100">Episodes:</strong> {{ anime.episodes || 'N/A' }}
                        </div>
                        <button v-if="anime.season && anime.year"
                            @click="handleSeasonYearClick(anime.season, anime.year)"
                            class="bg-gray-800 rounded-lg px-3 py-1 text-sm text-gray-300 hover:bg-blue-600 transition-colors text-left">
                            <strong class="font-semibold text-gray-100">Season:</strong> {{ anime.season }} {{
                                anime.year }}
                        </button>
                        <button v-if="anime.studio" @click="handleTagClick('studio', anime.studio)"
                            class="bg-gray-800 rounded-lg px-3 py-1 text-sm text-gray-300 hover:bg-blue-600 transition-colors text-left">
                            <strong class="font-semibold text-gray-100">Studio:</strong> {{ anime.studio }}
                        </button>
                    </div>
                </aside>

                <!-- Right Column: Details -->
                <main class="md:col-span-3">
                    <!-- Library Actions & Global Score -->
                    <div class="flex justify-between items-center mb-6">
                        <div>
                            <button v-if="isLoggedIn && userLibraryEntry" @click="openEditModal"
                                class="bg-yellow-600 hover:bg-yellow-700 text-white font-bold py-3 px-6 rounded-lg w-full sm:w-auto transition-colors">
                                Edit Library Entry
                            </button>
                            <button v-else @click="addToLibrary" :disabled="isAdding"
                                class="bg-green-600 hover:bg-green-700 text-white font-bold py-3 px-6 rounded-lg w-full sm:w-auto transition-colors duration-300 disabled:bg-gray-500">
                                {{ isAdding ? 'Adding...' : 'Add to My Library' }}
                            </button>
                            <p v-if="addStatusMessage" class="mt-2 text-sm"
                                :class="addStatusIsError ? 'text-red-400' : 'text-green-400'">
                                {{ addStatusMessage }}
                            </p>
                        </div>
                        <!-- Global Score -->
                        <div class="flex items-center bg-blue-600 text-white px-4 py-2 rounded-lg text-2xl font-bold"
                            title="Global Score">
                            <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6 mr-2" viewBox="0 0 20 20"
                                fill="currentColor">
                                <path
                                    d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                            </svg>
                            {{ Number(anime.score)?.toFixed(2) || 'N/A' }}
                        </div>
                    </div>

                    <!-- Admin Actions -->
                    <div v-if="user && user.is_admin"
                        class="mb-6 p-4 bg-red-900/30 border border-red-500/50 rounded-lg">
                        <h3 class="text-lg font-bold text-red-400 mb-2">Admin Actions</h3>
                        <div class="flex space-x-2">
                            <button @click="handleAdminUpdate"
                                class="text-white font-bold py-2 px-4 rounded-md text-sm transition-colors bg-blue-600 hover:bg-blue-700">Update
                                from Jikan</button>
                            <button @click="handleAdminDelete"
                                class="text-white font-bold py-2 px-4 rounded-md text-sm transition-colors bg-red-600 hover:bg-red-700">Delete
                                from DB</button>
                        </div>
                    </div>

                    <div class="bg-gray-800 p-6 rounded-lg mb-6">
                        <h2 class="text-2xl font-semibold mb-3 border-b-2 border-gray-700 pb-2">Synopsis</h2>
                        <p class="text-gray-300 leading-relaxed">{{ anime.synopsis || 'No synopsis available.' }}</p>
                    </div>

                    <div>
                        <h3 class="text-xl font-semibold mb-3">Genres</h3>
                        <div class="flex flex-wrap gap-2 mb-4">
                            <button v-for="genre in anime.genres" :key="genre" @click="handleTagClick('genre', genre)"
                                class="bg-gray-700 text-gray-200 px-3 py-1 rounded-full text-sm hover:bg-blue-600 transition-colors">
                                {{ genre }}
                            </button>
                        </div>
                        <div v-if="anime.themes && anime.themes.length">
                            <h3 class="text-xl font-semibold mb-3">Themes</h3>
                            <div class="flex flex-wrap gap-2 mb-4">
                                <button v-for="theme in anime.themes" :key="theme"
                                    @click="handleTagClick('theme', theme)"
                                    class="bg-gray-700 text-gray-200 px-3 py-1 rounded-full text-sm hover:bg-blue-600 transition-colors">
                                    {{ theme }}
                                </button>
                            </div>
                        </div>
                        <div v-if="anime.demographics && anime.demographics.length">
                            <h3 class="text-xl font-semibold mb-3">Demographics</h3>
                            <div class="flex flex-wrap gap-2">
                                <button v-for="demographic in anime.demographics" :key="demographic"
                                    @click="handleTagClick('demographic', demographic)"
                                    class="bg-gray-700 text-gray-200 px-3 py-1 rounded-full text-sm hover:bg-blue-600 transition-colors">
                                    {{ demographic }}
                                </button>
                            </div>
                        </div>
                    </div>

                    <RelatedAnimeSection :animeId="id" />

                    <ReviewsSection :animeId="id" />

                </main>
            </div>
        </div>

        <!-- Edit Modal -->
        <EditLibraryModal :show="isEditModalVisible" :anime="anime" :entry="userLibraryEntry" @close="closeEditModal"
            @save="handleSaveChanges" @delete="handleDeleteEntry" />

        <!-- Login Notification Toast -->
        <NotificationToast :show="showLoginNotification" @close="showLoginNotification = false" />
    </div>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue';
import { useRouter } from 'vue-router';
import { useAuth } from '../composables/useAuth';
import { useNotifications } from '../composables/useNotifications';
import { useFilters } from '../composables/useFilters';
import api from '../api/apiService';
import EditLibraryModal from '../components/EditLibraryModal.vue';
import ReviewsSection from '../components/ReviewsSection.vue';
import NotificationToast from '../components/NotificationToast.vue';
import RelatedAnimeSection from '../components/RelatedAnimeSection.vue';

const props = defineProps({
    id: {
        type: [String, Number],
        required: true
    }
});

const router = useRouter();
const { isLoggedIn, user } = useAuth();
const { showNotification } = useNotifications();
const { activeFilters, applyFilters, resetFilters } = useFilters();

const anime = ref(null);
const loading = ref(true);
const error = ref('');

const isAdding = ref(false);
const addStatusMessage = ref('');
const addStatusIsError = ref(false);

const userLibraryEntry = ref(null);
const isEditModalVisible = ref(false);
const showLoginNotification = ref(false);

const fetchAnimeAndLibraryStatus = async () => {
    loading.value = true;
    error.value = '';
    try {
        const animeRes = await api.get(`/animes/${props.id}`);
        anime.value = animeRes.data.data.anime;

        if (isLoggedIn.value) {
            const libraryRes = await api.get('/library');
            const libraryList = libraryRes.data.data.library;
            userLibraryEntry.value = libraryList.find(item => item.id === anime.value.id) || null;
        }
    } catch (err) {
        console.error("Failed to fetch data:", err);
        error.value = 'Could not find that anime.';
    } finally {
        loading.value = false;
        window.scrollTo(0, 0);
    }
};

onMounted(fetchAnimeAndLibraryStatus);

watch(() => props.id, (newId, oldId) => {
    if (newId !== oldId) {
        fetchAnimeAndLibraryStatus();
    }
});

const handleTagClick = (filterType, value) => {
    if (!value) return;
    resetFilters();
    activeFilters[filterType] = value;
    applyFilters();
    router.push('/');
};

const handleSeasonYearClick = (season, year) => {
    if (!season || !year) return;
    resetFilters();
    activeFilters.season = season;
    activeFilters.year = year;
    applyFilters();
    router.push('/');
}

const addToLibrary = async () => {
    if (!isLoggedIn.value) {
        showNotification({
            title: 'Authentication Required',
            message: `Please <a href="/login" class="font-medium text-blue-400 hover:underline">login</a> to add anime to your library.`,
            type: 'info'
        });
        return;
    }

    isAdding.value = true;
    addStatusMessage.value = '';
    addStatusIsError.value = false;
    try {
        await api.post('/library', { anime_id: anime.value.id });
        addStatusMessage.value = 'Successfully added to your library!';
        fetchAnimeAndLibraryStatus();
    } catch (err) {
        console.error('Failed to add to library:', err);
        addStatusMessage.value = 'Could not add to library. You may already have this anime.';
        addStatusIsError.value = true;
    } finally {
        isAdding.value = false;
    }
};

const openEditModal = () => { isEditModalVisible.value = true; };
const closeEditModal = () => { isEditModalVisible.value = false; };

const handleSaveChanges = async (updatedEntry) => {
    try {
        await api.patch(`/library/${anime.value.id}`, {
            status: updatedEntry.status,
            personalRating: updatedEntry.personal_rating,
            isFavorite: updatedEntry.is_favorite,
        });
        closeEditModal();
        router.push('/library');
    } catch (err) {
        console.error('Failed to save changes:', err);
    }
};

const handleDeleteEntry = async () => {
    if (window.confirm('Are you sure you want to remove this anime from your library?')) {
        try {
            await api.delete(`/library/${anime.value.id}`);
            closeEditModal();
            router.push('/library');
        } catch (err) {
            console.error('Failed to delete entry:', err);
        }
    }
};

// --- Admin Actions ---
const handleAdminUpdate = async () => {
    if (!confirm(`Are you sure you want to update this anime from Jikan? This will overwrite existing data.`)) return;
    try {
        await api.patch(`/admin/update/anime/${anime.value.mal_id}`);
        showNotification({ title: 'Success', message: 'Anime updated successfully.', type: 'success' });
        fetchAnimeAndLibraryStatus();
    } catch (err) {
        console.error('Admin update failed:', err);
        showNotification({ title: 'Error', message: 'Failed to update anime.', type: 'error' });
    }
};

const handleAdminDelete = async () => {
    if (!confirm(`DANGER: Are you sure you want to permanently delete "${anime.value.title}" from the database? This cannot be undone.`)) return;
    try {
        await api.delete(`/animes/${anime.value.id}`);
        showNotification({ title: 'Success', message: 'Anime deleted successfully.', type: 'success' });
        router.push('/');
    } catch (err) {
        console.error('Admin delete failed:', err);
        showNotification({ title: 'Error', message: 'Failed to delete anime.', type: 'error' });
    }
};

const onImageError = (event) => {
    event.target.src = 'https://placehold.co/500x750/1f2937/ffffff?text=Image+Not+Found';
};
</script>
