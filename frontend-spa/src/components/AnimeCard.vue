<!-- src/components/AnimeCard.vue -->
<template>
    <router-link :to="`/anime/${anime.id}`"
        class="anime-card-container group rounded-lg overflow-hidden relative transition-all duration-300 ease-in-out transform hover:-translate-y-2 hover:shadow-2xl hover:shadow-blue-500/30 block">
        <div class="relative">
            <img :src="anime.cover_image" :alt="anime.title" class="w-full h-auto object-cover aspect-[2/3] bg-gray-800"
                @error="onImageError" />
            <!-- Overlay shown on hover -->
            <div
                class="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent flex flex-col justify-end p-3 text-white opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                <div class="flex items-center font-bold text-sm mb-1">
                    <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 mr-1 text-yellow-400" viewBox="0 0 20 20"
                        fill="currentColor">
                        <path
                            d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                    </svg>
                    <span>{{ Number(anime.score)?.toFixed(2) || 'N/A' }}</span>
                </div>
                <p class="text-xs text-gray-300">{{ anime.episodes || '?' }} episodes</p>
            </div>
        </div>
        <h3 class="mt-2 text-sm font-semibold text-gray-200 group-hover:text-blue-400 transition-colors truncate p-2">
            {{ anime.title }}
        </h3>
    </router-link>
</template>

<script setup>
defineProps({
    anime: {
        type: Object,
        required: true
    }
});

const onImageError = (event) => {
    event.target.src = 'https://placehold.co/400x600/1f2937/ffffff?text=No+Image';
};
</script>

<style scoped>
.anime-card-container {
    cursor: pointer;
    background-color: #1f2937;
    /* bg-gray-800 */
}
</style>
