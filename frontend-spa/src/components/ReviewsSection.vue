<!-- src/components/ReviewsSection.vue -->
<template>
    <div class="mt-8">
        <div class="flex justify-between items-center mb-4">
            <h2 class="text-2xl font-semibold flex items-center">
                <svg class="h-6 w-6 mr-3 text-gray-400" xmlns="http://www.w3.org/2000/svg" fill="none"
                    viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round"
                        d="M8.625 12a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H8.25m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H12m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0h-.375M21 12c0 4.556-4.03 8.25-9 8.25a9.764 9.764 0 01-2.555-.337A5.972 5.972 0 015.41 20.97a5.969 5.969 0 01-.474-.065 4.48 4.48 0 00.978-2.025c.09-.455.09-.934 0-1.391a5.972 5.972 0 01-1.562-4.413 9.022 9.022 0 015.932-8.351 5.972 5.972 0 011.053 2.22a5.972 5.972 0 01.474 2.132c.09.455.09.934 0 1.391a5.972 5.972 0 01-1.562-4.413 9.022 9.022 0 015.932 8.351z" />
                </svg>
                User Reviews
            </h2>

            <div class="relative" :title="userHasReviewed ? 'You have already reviewed this anime.' : ''">
                <button :disabled="userHasReviewed" @click="handleWriteReviewClick"
                    class="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-lg transition-colors disabled:bg-gray-600 disabled:cursor-not-allowed">
                    Write a Review
                </button>
            </div>
        </div>

        <!-- Loading State -->
        <div v-if="loading" class="text-center text-gray-400 py-4">Loading reviews...</div>

        <!-- Error State -->
        <div v-else-if="error" class="text-center text-red-400 py-4">{{ error }}</div>

        <!-- No Reviews State -->
        <div v-else-if="reviews.length === 0" class="text-center text-gray-400 py-8 bg-gray-800 rounded-lg">
            <p>No reviews yet. Be the first to write one!</p>
        </div>

        <!-- Reviews List -->
        <div v-else class="space-y-4">
            <div v-for="review in reviews" :key="review.id" class="bg-gray-800 p-4 rounded-lg">
                <div class="flex items-center justify-between mb-2">
                    <div class="flex items-center">
                        <div
                            class="flex-shrink-0 h-10 w-10 rounded-full bg-purple-500 flex items-center justify-center text-white font-bold mr-3">
                            <img v-if="review.avatar_url" class="h-10 w-10 rounded-full object-cover"
                                :src="review.avatar_url" alt="User Avatar">
                            <span v-else>{{ review.username.charAt(0).toUpperCase() }}</span>
                        </div>
                        <div>
                            <p class="font-semibold">{{ review.username }}</p>
                            <div class="flex items-center">
                                <span v-for="star in 10" :key="star">
                                    <svg v-if="star <= review.rating" class="h-5 w-5 text-yellow-400"
                                        fill="currentColor" viewBox="0 0 20 20">
                                        <path
                                            d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                                    </svg>
                                    <svg v-else class="h-5 w-5 text-gray-600" fill="currentColor" viewBox="0 0 20 20">
                                        <path
                                            d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                                    </svg>
                                </span>
                            </div>
                        </div>
                    </div>
                    <div class="flex items-center space-x-2">
                        <!-- User's own Edit/Delete buttons -->
                        <div v-if="isLoggedIn && Number(user?.id) === Number(review.user_id)" class="flex space-x-2">
                            <button @click="openReviewModal(review)" class="p-1 text-gray-400 hover:text-white"
                                title="Edit your review">
                                <svg class="h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"
                                    stroke-width="1.5" stroke="currentColor">
                                    <path stroke-linecap="round" stroke-linejoin="round"
                                        d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10" />
                                </svg>
                            </button>
                            <button @click="handleDeleteReview(review.id)" class="p-1 text-gray-400 hover:text-red-500"
                                title="Delete your review">
                                <svg class="h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"
                                    stroke-width="1.5" stroke="currentColor">
                                    <path stroke-linecap="round" stroke-linejoin="round"
                                        d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.134-2.033-2.134H8.718c-1.123 0-2.033.954-2.033 2.134v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
                                </svg>
                            </button>
                        </div>
                        <!-- Admin Delete Button -->
                        <button v-if="isLoggedIn && user?.is_admin && Number(user?.id) !== Number(review.user_id)"
                            @click="handleAdminDeleteReview(review.id)" class="p-1 text-red-500 hover:text-red-400"
                            title="Admin: Delete this review">
                            <svg class="h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"
                                stroke-width="1.5" stroke="currentColor">
                                <path stroke-linecap="round" stroke-linejoin="round"
                                    d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
                            </svg>
                        </button>
                    </div>
                </div>
                <p class="text-gray-300">{{ review.comment }}</p>
            </div>
        </div>

        <!-- Review Form Modal -->
        <ReviewFormModal :show="isReviewModalVisible" :review="reviewToEdit" @close="closeReviewModal"
            @save="handleSaveReview" />
    </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue';
import { useAuth } from '../composables/useAuth';
import { useNotifications } from '../composables/useNotifications';
import api from '../api/apiService';
import ReviewFormModal from './ReviewFormModal.vue';

const props = defineProps({
    animeId: {
        type: [String, Number],
        required: true
    }
});

const { isLoggedIn, user } = useAuth();
const { showNotification } = useNotifications();
const reviews = ref([]);
const loading = ref(true);
const error = ref('');
const isReviewModalVisible = ref(false);
const reviewToEdit = ref(null);

const userHasReviewed = computed(() => {
    if (!isLoggedIn.value || !reviews.value.length || !user.value) return false;
    return reviews.value.some(review => Number(review.user_id) === Number(user.value.id));
});

const fetchReviews = async () => {
    loading.value = true;
    error.value = '';
    try {
        const response = await api.get(`/reviews/anime/${props.animeId}`);
        reviews.value = response.data.data.reviews;
    } catch (err) {
        if (err.response && err.response.status === 404) {
            reviews.value = [];
        } else {
            console.error('Failed to fetch reviews:', err);
            reviews.value = [];
        }
    } finally {
        loading.value = false;
    }
};

onMounted(fetchReviews);

const openReviewModal = (review = null) => {
    reviewToEdit.value = review;
    isReviewModalVisible.value = true;
};
const closeReviewModal = () => {
    isReviewModalVisible.value = false;
    reviewToEdit.value = null;
};

const handleWriteReviewClick = () => {
    if (isLoggedIn.value) {
        openReviewModal(null);
    } else {
        showNotification({
            title: 'Authentication Required',
            message: `Please <a href="/login" class="font-medium text-blue-400 hover:underline">login</a> to write a review.`,
            type: 'info'
        });
    }
};

const handleSaveReview = async (reviewData) => {
    try {
        if (reviewToEdit.value) {
            await api.patch(`/reviews/${reviewToEdit.value.id}`, reviewData);
        } else {
            await api.post('/reviews', {
                anime_id: props.animeId,
                ...reviewData,
            });
        }
        fetchReviews();
    } catch (err) {
        console.error('Failed to save review:', err);
    }
};

const handleDeleteReview = async (reviewId) => {
    if (window.confirm('Are you sure you want to delete your review?')) {
        try {
            await api.delete(`/reviews/${reviewId}`);
            fetchReviews();
        } catch (err) {
            console.error('Failed to delete review:', err);
        }
    }
};

const handleAdminDeleteReview = async (reviewId) => {
    if (window.confirm('[ADMIN] Are you sure you want to delete this user\'s review?')) {
        try {
            await api.delete(`/admin/reviews/${reviewId}`);
            showNotification({ title: 'Success', message: 'Review deleted by admin.', type: 'success' });
            fetchReviews();
        } catch (err) {
            showNotification({ title: 'Error', message: 'Failed to delete review.', type: 'error' });
            console.error('Failed to delete review as admin:', err);
        }
    }
};
</script>
