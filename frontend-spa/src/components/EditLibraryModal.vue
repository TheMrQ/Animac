<!-- src/components/EditLibraryModal.vue -->
<template>
    <transition name="modal-fade">
        <div v-if="show" class="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm"
            @click.self="close">
            <div class="bg-gray-800 rounded-lg shadow-xl w-full max-w-md m-4" @click.stop>
                <div class="p-6">
                    <h2 class="text-2xl font-bold text-white mb-4">Edit "{{ anime.title }}"</h2>

                    <form @submit.prevent="saveChanges">
                        <div class="space-y-4">
                            <!-- Status Dropdown -->
                            <div>
                                <label for="status" class="block text-sm font-medium text-gray-300 mb-1">Status</label>
                                <select id="status" v-model="editableEntry.status"
                                    class="w-full px-4 py-2 text-white bg-gray-700 border border-gray-600 rounded-md focus:border-blue-500 focus:ring-blue-500">
                                    <option value="watching">Watching</option>
                                    <option value="completed">Completed</option>
                                    <option value="planned">Planned</option>
                                    <option value="on_hold">On Hold</option>
                                    <option value="dropped">Dropped</option>
                                </select>
                            </div>

                            <!-- Personal Rating -->
                            <div>
                                <label for="rating" class="block text-sm font-medium text-gray-300 mb-1">Your Rating
                                    (0-10)</label>
                                <input type="number" id="rating" v-model="editableEntry.personal_rating" min="0"
                                    max="10" step="0.5"
                                    class="w-full px-4 py-2 text-white bg-gray-700 border border-gray-600 rounded-md focus:border-blue-500 focus:ring-blue-500" />
                            </div>

                            <!-- Is Favorite Checkbox -->
                            <div class="flex items-center">
                                <input type="checkbox" id="isFavorite" v-model="editableEntry.is_favorite"
                                    class="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500" />
                                <label for="isFavorite" class="ml-2 block text-sm text-gray-300">Mark as
                                    Favorite</label>
                            </div>
                        </div>

                        <!-- Action Buttons -->
                        <div class="mt-6 flex justify-between items-center">
                            <button type="button" @click="handleDelete"
                                class="px-4 py-2 text-sm font-medium text-red-400 hover:bg-red-900/50 rounded-md transition-colors">
                                Delete from Library
                            </button>
                            <div class="space-x-2">
                                <button type="button" @click="close"
                                    class="px-4 py-2 text-sm font-medium text-gray-300 hover:bg-gray-700 rounded-md transition-colors">
                                    Cancel
                                </button>
                                <button type="submit"
                                    class="px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-md transition-colors">
                                    Save Changes
                                </button>
                            </div>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    </transition>
</template>

<script setup>
import { ref, watch } from 'vue';

const props = defineProps({
    show: Boolean,
    anime: Object,
    entry: Object, // The user's library entry for this anime
});

const emit = defineEmits(['close', 'save', 'delete']);

const editableEntry = ref({
    status: 'planned',
    personal_rating: null,
    is_favorite: false,
});

// When the modal is shown, copy the entry prop to a local ref so we can edit it
watch(() => props.entry, (newEntry) => {
    if (newEntry) {
        // Create a copy to avoid directly mutating the prop
        editableEntry.value = { ...newEntry };
    }
}, { immediate: true, deep: true });

const close = () => emit('close');
const saveChanges = () => emit('save', editableEntry.value);
const handleDelete = () => emit('delete', props.anime.id);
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
