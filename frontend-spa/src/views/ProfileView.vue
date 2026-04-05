<template>
    <div class="bg-gray-900 min-h-screen text-white p-4 sm:p-8">
        <div class="max-w-4xl mx-auto">
            <h1 class="text-4xl font-bold mb-8 border-b border-gray-700 pb-4">My Profile</h1>

            <!-- Loading State -->
            <div v-if="loading" class="text-center py-10">
                <p>Loading your profile...</p>
            </div>

            <!-- Error State -->
            <div v-else-if="error" class="text-center text-red-400 bg-red-900/50 p-4 rounded-lg">
                <p>{{ error }}</p>
            </div>

            <!-- Profile Content -->
            <div v-else-if="profile" class="grid grid-cols-1 md:grid-cols-3 gap-8">
                <aside class="md:col-span-1">
                    <div class="w-48 h-48 rounded-full mx-auto border-4 border-gray-700 overflow-hidden">
                        <img v-if="isValidAvatar && !avatarError" :src="editableProfile.avatar_url" alt="User Avatar"
                            class="w-full h-full object-cover" @error="onAvatarError">
                        <div v-else
                            class="w-full h-full bg-gray-700 flex items-center justify-center text-gray-400 text-lg">
                            No Avatar
                        </div>
                    </div>
                    <div class="text-center mt-4">
                        <h2 class="text-2xl font-bold">{{ profile.username }}</h2>
                        <p class="text-sm text-gray-400">Joined on: {{ new Date(profile.created_at).toLocaleDateString()
                            }}</p>
                        <span v-if="profile.is_admin"
                            class="mt-2 inline-block bg-indigo-500 text-white text-xs font-bold px-2 py-1 rounded-full">Admin</span>
                    </div>
                </aside>

                <!-- Right Column: Edit Form -->
                <main class="md:col-span-2">
                    <form @submit.prevent="handleUpdateProfile" class="bg-gray-800 p-6 rounded-lg space-y-6">
                        <h3 class="text-xl font-semibold">Edit Profile</h3>

                        <div>
                            <label for="email" class="block text-sm font-medium text-gray-300 mb-1">Email
                                Address</label>
                            <input type="email" id="email" v-model="editableProfile.email"
                                class="w-full px-4 py-2 text-white bg-gray-700 border border-gray-600 rounded-md focus:border-blue-500 focus:ring-blue-500" />
                        </div>

                        <div>
                            <label for="avatar_url" class="block text-sm font-medium text-gray-300 mb-1">Avatar
                                URL</label>
                            <input type="url" id="avatar_url" v-model="editableProfile.avatar_url"
                                placeholder="https://example.com/image.png"
                                class="w-full px-4 py-2 text-white bg-gray-700 border border-gray-600 rounded-md focus:border-blue-500 focus:ring-blue-500" />
                        </div>

                        <!-- Success/Error Messages -->
                        <div v-if="updateMessage" class="p-3 text-sm text-center rounded-lg"
                            :class="updateIsError ? 'text-red-300 bg-red-500/30' : 'text-green-300 bg-green-500/30'">
                            {{ updateMessage }}
                        </div>

                        <div class="text-right">
                            <button type="submit" :disabled="isUpdating"
                                class="px-6 py-2 font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-md transition-colors disabled:bg-gray-500">
                                {{ isUpdating ? 'Saving...' : 'Save Changes' }}
                            </button>
                        </div>
                    </form>
                </main>
            </div>
        </div>
    </div>
</template>

<script setup>
import { ref, onMounted, computed, watch } from 'vue';
import api from '../api/apiService';
import { useAuth } from '../composables/useAuth';
const { fetchUserProfile } = useAuth(); 

const profile = ref(null);
const editableProfile = ref({ email: '', avatar_url: '' });
const loading = ref(true);
const error = ref('');

const isUpdating = ref(false);
const updateMessage = ref('');
const updateIsError = ref(false);

const avatarError = ref(false);

const isValidAvatar = computed(() => {
    return editableProfile.value.avatar_url && editableProfile.value.avatar_url.startsWith('http');
});

watch(profile, () => {
    avatarError.value = false;
});

const onAvatarError = () => {
    avatarError.value = true;
};

const fetchProfile = async () => {
    try {
        const response = await api.get('/users/profile');
        profile.value = response.data.data.user;
        editableProfile.value = {
            email: profile.value.email,
            avatar_url: profile.value.avatar_url
        };
    } catch (err) {
        console.error('Failed to fetch profile:', err);
        error.value = 'Could not load your profile. Please log in again.';
    } finally {
        loading.value = false;
    }
};

onMounted(fetchProfile);

const handleUpdateProfile = async () => {
    isUpdating.value = true;
    updateMessage.value = '';
    updateIsError.value = false;

    try {
        await api.patch('/users/profile', {
            email: editableProfile.value.email,
            avatar_url: editableProfile.value.avatar_url,
        });
        updateMessage.value = 'Profile updated successfully!';
        fetchProfile();
        await fetchUserProfile();
    } catch (err) {
        console.error('Failed to update profile:', err);
        updateMessage.value = err.response?.data?.message || 'Failed to update profile.';
        updateIsError.value = true;
    } finally {
        isUpdating.value = false;
    }
};
</script>
