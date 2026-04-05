<!-- src/components/ReviewFormModal.vue -->
<template>
    <transition name="modal-fade">
        <div v-if="show" class="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm"
            @click.self="close">
            <div class="bg-gray-800 rounded-lg shadow-xl w-full max-w-lg m-4" @click.stop>
                <div class="p-6">
                    <h2 class="text-2xl font-bold text-white mb-4">{{ isEditing ? 'Edit Your Review' : 'Write a Review'
                        }}</h2>

                    <form @submit.prevent="submitReview">
                        <div class="space-y-4">
                            <!-- Star Rating -->
                            <div>
                                <label class="block text-sm font-medium text-gray-300 mb-2">Your Rating</label>
                                <div class="flex items-center space-x-1">
                                    <button type="button" v-for="star in 10" :key="star" @click="rating = star"
                                        @mouseover="hoverRating = star" @mouseleave="hoverRating = 0"
                                        class="text-3xl transition-colors"
                                        :class="[(hoverRating || rating) >= star ? 'text-yellow-400' : 'text-gray-600']">
                                        ★
                                    </button>
                                </div>
                            </div>

                            <!-- Comment Textarea -->
                            <div>
                                <label for="comment" class="block text-sm font-medium text-gray-300 mb-1">Your
                                    Review</label>
                                <textarea id="comment" v-model="comment" rows="5"
                                    placeholder="What did you think of this anime?"
                                    class="w-full px-4 py-2 text-white bg-gray-700 border border-gray-600 rounded-md focus:border-blue-500 focus:ring-blue-500"></textarea>
                            </div>
                        </div>

                        <!-- Action Buttons -->
                        <div class="mt-6 flex justify-end space-x-2">
                            <button type="button" @click="close"
                                class="px-4 py-2 text-sm font-medium text-gray-300 hover:bg-gray-700 rounded-md transition-colors">
                                Cancel
                            </button>
                            <button type="submit"
                                class="px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-md transition-colors">
                                Submit Review
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    </transition>
</template>

<script setup>
import { ref, watch, computed } from 'vue';

const props = defineProps({
    show: Boolean,
    review: { // This prop will contain the review object when editing
        type: Object,
        default: null
    },
});

const emit = defineEmits(['close', 'save']);

const rating = ref(0);
const hoverRating = ref(0);
const comment = ref('');

const isEditing = computed(() => !!props.review);

// Watch for the 'review' prop to change. When it does, pre-fill the form.
watch(() => props.review, (newReview) => {
    if (newReview) {
        // We are editing, so fill the form with existing data
        rating.value = newReview.rating;
        comment.value = newReview.comment;
    } else {
        // We are creating a new review, so reset the form
        rating.value = 0;
        comment.value = '';
    }
}, { immediate: true });


const close = () => {
    emit('close');
};

const submitReview = () => {
    if (rating.value === 0) {
        console.warn('Rating cannot be zero.');
        return;
    }
    emit('save', {
        rating: rating.value,
        comment: comment.value,
    });
    close();
};
</script>

<style scoped>
.modal-fade-enter-active,
.modal-fade-leave-active {
    transition: opacity 0.3s ease;
}

.modal-fade-enter-from,
.modal-fade-leave-to {
    opacity: 0;
}
</style>
