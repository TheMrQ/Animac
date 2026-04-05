<!-- src/components/RelatedAnimeSection.vue -->
<template>
    <div v-if="!loading && relatedAnimes.length > 0" class="mt-8">
        <h2 class="text-2xl font-semibold mb-4">Related Anime</h2>
        <div class="relative group">
            <!-- Scrollable Container -->
            <div ref="scrollContainer" class="flex space-x-4 overflow-x-auto pb-4 scrollbar-hide"
                @scroll.passive="updateScrollButtons">
                <div v-for="anime in relatedAnimes" :key="anime.id" class="flex-shrink-0 w-1/3 sm:w-1/4 md:w-1/6">
                    <AnimeCard :anime="anime" />
                </div>
            </div>

            <!-- Left Scroll Button -->
            <button v-if="canScrollLeft" @click="scrollLeft"
                class="absolute top-1/2 -translate-y-1/2 left-0 ml-2 bg-gray-800/70 text-white p-2 rounded-full opacity-0 group-hover:opacity-100 transition-opacity z-10">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24"
                    stroke="currentColor" stroke-width="2">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M15 19l-7-7 7-7" />
                </svg>
            </button>

            <!-- Right Scroll Button -->
            <button v-if="canScrollRight" @click="scrollRight"
                class="absolute top-1/2 -translate-y-1/2 right-0 mr-2 bg-gray-800/70 text-white p-2 rounded-full opacity-0 group-hover:opacity-100 transition-opacity z-10">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24"
                    stroke="currentColor" stroke-width="2">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M9 5l7 7-7 7" />
                </svg>
            </button>
        </div>
    </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, watch } from 'vue';
import api from '../api/apiService';
import AnimeCard from './AnimeCard.vue';

const props = defineProps({
    animeId: {
        type: [String, Number],
        required: true
    }
});

const relatedAnimes = ref([]);
const loading = ref(true);
const scrollContainer = ref(null);
const canScrollLeft = ref(false);
const canScrollRight = ref(false);

const fetchRelatedAnime = async (id) => {
    if (!id) return;
    loading.value = true;
    try {
        const response = await api.get(`/animes/${id}/related`);
        relatedAnimes.value = response.data.data.animes;
        setTimeout(updateScrollButtons, 100);
    } catch (error) {
        console.error('Failed to fetch related anime:', error);
        relatedAnimes.value = [];
    } finally {
        loading.value = false;
    }
};

const updateScrollButtons = () => {
    const el = scrollContainer.value;
    if (el) {
        canScrollLeft.value = el.scrollLeft > 0;
        canScrollRight.value = el.scrollWidth > el.clientWidth && el.scrollLeft < el.scrollWidth - el.clientWidth - 1;
    }
};

// 
const getScrollAmount = () => {
    const el = scrollContainer.value;
    if (el && el.children.length > 0) {
        const card = el.children[0];
        const style = window.getComputedStyle(card);
        const marginRight = parseFloat(style.marginRight) || 16;
        return card.offsetWidth + marginRight;
    }
    return 200;
};

const scrollLeft = () => {
    const amount = getScrollAmount();
    scrollContainer.value?.scrollBy({ left: -amount, behavior: 'smooth' });
};

const scrollRight = () => {
    const amount = getScrollAmount();
    scrollContainer.value?.scrollBy({ left: amount, behavior: 'smooth' });
};

onMounted(() => {
    fetchRelatedAnime(props.animeId);
    window.addEventListener('resize', updateScrollButtons);
});

onUnmounted(() => {
    window.removeEventListener('resize', updateScrollButtons);
});

watch(() => props.animeId, (newId) => {
    fetchRelatedAnime(newId);
});

</script>

<style scoped>
.scrollbar-hide::-webkit-scrollbar {
    display: none;
}

.scrollbar-hide {
    -ms-overflow-style: none;
    /* IE and Edge */
    scrollbar-width: none;
    /* Firefox */
}
</style>
