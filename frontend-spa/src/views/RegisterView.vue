<!-- src/views/RegisterView.vue -->
<template>
    <div class="relative min-h-screen bg-gray-900 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
        <div class="absolute inset-0 z-0">
            <div class="wallpaper" :style="{ backgroundImage: `url(${wallpaperUrl})` }"></div>
            <div class="absolute inset-0 bg-black/70"></div>
        </div>

        <div class="relative z-10 w-full max-w-md p-8 space-y-8 bg-gray-800/80 backdrop-blur-md rounded-2xl shadow-2xl">
            <div class="text-center">
                <!-- Logo -->
                <svg class="mx-auto h-12 w-auto text-blue-500" xmlns="http://www.w3.org/2000/svg" fill="none"
                    viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round"
                        d="M15.59 14.37a6 6 0 01-5.84 7.38v-4.82m5.84-2.56a12.02 12.02 0 00-5.84 0m5.84 0a12.02 12.02 0 01-5.84 0m-5.84 0a12.02 12.02 0 005.84 0m-5.84 0a6 6 0 01-7.38-5.84m13.22 0a6 6 0 00-7.38 5.84m7.38 0a6 6 0 015.84 2.56m-5.84-2.56a12.02 12.02 0 015.84 0m-5.84 0a12.02 12.02 0 00-5.84 0" />
                </svg>
                <h1 class="mt-4 text-3xl font-bold text-white">Create an Account</h1>
            </div>

            <form @submit.prevent="handleRegister" class="space-y-6">
                <div>
                    <label for="username" class="sr-only">Username</label>
                    <input v-model="username" type="text" id="username" required placeholder="Username"
                        class="w-full px-4 py-3 text-white bg-gray-700/50 border-2 border-gray-600 rounded-md focus:border-blue-500 focus:ring-blue-500 transition-colors" />
                </div>

                <div>
                    <label for="email" class="sr-only">Email</label>
                    <input v-model="email" type="email" id="email" required placeholder="Email"
                        class="w-full px-4 py-3 text-white bg-gray-700/50 border-2 border-gray-600 rounded-md focus:border-blue-500 focus:ring-blue-500 transition-colors" />
                </div>

                <div>
                    <label for="password" class="sr-only">Password</label>
                    <input v-model="password" type="password" id="password" required placeholder="Password"
                        class="w-full px-4 py-3 text-white bg-gray-700/50 border-2 border-gray-600 rounded-md focus:border-blue-500 focus:ring-blue-500 transition-colors" />
                </div>

                <!-- Error Message -->
                <div v-if="error" class="p-3 text-sm text-center text-red-300 bg-red-500/30 rounded-lg">
                    {{ error }}
                </div>

                <!-- Success Message -->
                <div v-if="successMessage" class="p-3 text-sm text-center text-green-300 bg-green-500/30 rounded-lg">
                    {{ successMessage }}
                </div>

                <div>
                    <button type="submit" :disabled="loading"
                        class="w-full py-3 font-semibold text-white bg-blue-600 rounded-md hover:bg-blue-700 disabled:bg-gray-500 transition-all transform hover:scale-105">
                        <span v-if="loading">Creating Account...</span>
                        <span v-else>Register</span>
                    </button>
                </div>
            </form>
            <p class="text-sm text-center text-gray-400">
                Already have an account?
                <router-link to="/login" class="font-medium text-blue-400 hover:text-blue-300">
                    Sign in
                </router-link>
            </p>
        </div>
    </div>
</template>

<script setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import api from '../api/apiService';
import wallpaperUrl from '../assets/wallpaper3.jpg'; // Using a different wallpaper for variety

const username = ref('');
const email = ref('');
const password = ref('');
const loading = ref(false);
const error = ref('');
const successMessage = ref('');
const router = useRouter();

const handleRegister = async () => {
    loading.value = true;
    error.value = '';
    successMessage.value = '';

    try {
        await api.post('/auth/register', {
            username: username.value,
            email: email.value,
            password: password.value,
        });

        successMessage.value = 'Registration successful! Redirecting to login...';

        setTimeout(() => {
            router.push('/login');
        }, 2000);

    } catch (err) {
        error.value = 'Registration failed. The username or email may already be taken.';
        console.error('Registration error:', err);
    } finally {
        loading.value = false;
    }
};
</script>

<style scoped>
.wallpaper {
    width: 100%;
    height: 100%;
    background-size: cover;
    background-position: center;
    filter: blur(4px);
}
</style>
