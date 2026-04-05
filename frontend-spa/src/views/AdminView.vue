<!-- src/views/AdminView.vue -->
<template>
    <div class="bg-gray-900 min-h-screen text-white p-4 sm:p-8">
        <div class="max-w-4xl mx-auto">
            <h1 class="text-4xl font-bold mb-8 border-b border-gray-700 pb-4 flex items-center">
                <svg class="h-8 w-8 mr-3 text-red-500" xmlns="http://www.w3.org/2000/svg" fill="none"
                    viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round"
                        d="M11.42 15.17L17.25 21A2.652 2.652 0 0021 17.25l-5.877-5.877M11.42 15.17l2.472-2.472a3.75 3.75 0 00-5.304-5.304L2.44 12.44a3.75 3.75 0 005.304 5.304l2.472-2.472z" />
                    <path stroke-linecap="round" stroke-linejoin="round" d="M5.636 5.636l9.192 9.192" />
                </svg>
                Admin Panel
            </h1>

            <div v-if="!user || !user.is_admin" class="text-center py-20 bg-gray-800 rounded-lg">
                <h2 class="text-2xl font-semibold text-red-400">Access Denied</h2>
                <p class="text-gray-400 mt-2">You do not have permission to view this page.</p>
            </div>

            <div v-else class="space-y-6">

                <!-- Add Anime by Season Section -->
                <div class="bg-gray-800 p-6 rounded-lg border border-gray-700">
                    <h3 class="text-xl font-semibold">Add Anime by Season</h3>
                    <p class="text-gray-400 text-sm mt-1 mb-4">Fetch and save all anime for a specific season and year
                        from Jikan. This will add new anime and update existing ones.</p>
                    <div class="flex items-center space-x-2">
                        <select v-model="seasonToAdd.season"
                            class="appearance-none w-full px-3 py-2 text-white bg-gray-700 border border-gray-600 rounded-md focus:border-blue-500 focus:ring-blue-500">
                            <option value="winter">Winter</option>
                            <option value="spring">Spring</option>
                            <option value="summer">Summer</option>
                            <option value="fall">Fall</option>
                        </select>
                        <input type="number" v-model="seasonToAdd.year" placeholder="Year"
                            class="appearance-none w-24 px-3 py-2 text-white bg-gray-700 border border-gray-600 rounded-md focus:border-blue-500 focus:ring-blue-500" />
                        <button @click="addSeason"
                            class="text-white font-bold py-2 px-4 rounded-md transition-colors transform hover:scale-105 bg-green-600 hover:bg-green-700 whitespace-nowrap">
                            Add Season
                        </button>
                    </div>
                </div>

                <!-- DANGEROUS: Update All -->
                <div class="bg-gray-800 p-6 rounded-lg border border-red-500/50">
                    <h3 class="text-xl font-semibold text-red-400">Update All Anime</h3>
                    <p class="text-gray-400 text-sm mt-1 mb-4">
                        This will trigger a very long-running process to update every single anime in the database from
                        Jikan. Use with extreme caution.
                    </p>
                    <button @click="updateAll"
                        class="text-white font-bold py-2 px-4 rounded-md transition-colors transform hover:scale-105 bg-red-600 hover:bg-red-700">Initiate
                        Full Update</button>
                </div>
            </div>
        </div>
    </div>
</template>

<script setup>
import { ref } from 'vue';
import { useAuth } from '../composables/useAuth';
import api from '../api/apiService';
import { useNotifications } from '../composables/useNotifications';

const { user } = useAuth();
const { showNotification } = useNotifications();

const seasonToAdd = ref({ season: 'summer', year: new Date().getFullYear() });

const addSeason = async () => {
    if (!seasonToAdd.value.year) return;
    if (!confirm(`Are you sure you want to add all anime for ${seasonToAdd.value.season} ${seasonToAdd.value.year}? This may take a while.`)) return;
    try {
        const response = await api.post('/admin/add-season', seasonToAdd.value);
        showNotification({ title: 'In Progress', message: response.data.message || 'Process to add seasonal anime has started.' });
    } catch (err) {
        showNotification({ title: 'Error', message: err.response?.data?.message || 'Failed to start the process.', type: 'error' });
    }
};

const updateAll = async () => {
    if (!confirm('DANGER: This will update ALL anime in the database and may take a very long time. Are you absolutely sure?')) return;
    try {
        const response = await api.patch('/admin/update/all');
        showNotification({ title: 'In Progress', message: response.data.message || 'Full database update process has been initiated.' });
    } catch (err) {
        showNotification({ title: 'Error', message: err.response?.data?.message || 'Failed to start full update.', type: 'error' });
    }
};
</script>
