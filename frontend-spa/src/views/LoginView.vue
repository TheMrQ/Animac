<!-- src/views/LoginView.vue -->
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
                <h1 class="mt-4 text-3xl font-bold text-white">Login to Animac</h1>
            </div>

            <form @submit.prevent="handleLogin" class="space-y-6">
                <div>
                    <label for="username" class="sr-only">Username</label>
                    <input v-model="username" type="text" id="username" required placeholder="Username"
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

                <div>
                    <button type="submit" :disabled="loading"
                        class="w-full py-3 font-semibold text-white bg-blue-600 rounded-md hover:bg-blue-700 disabled:bg-gray-500 transition-all transform hover:scale-105">
                        <span v-if="loading">Logging in...</span>
                        <span v-else>Login</span>
                    </button>
                </div>
            </form>

            <p class="text-sm text-center text-gray-400">
                Don't have an account?
                <router-link to="/register" class="font-medium text-blue-400 hover:text-blue-300">
                    Sign up
                </router-link>
            </p>
        </div>
    </div>
</template>

<script setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { useAuth } from '../composables/useAuth';
import wallpaperUrl from '../assets/wallpaper2.jpg';

const username = ref('');
const password = ref('');
const loading = ref(false);
const error = ref('');
const router = useRouter();
const { login } = useAuth();

const handleLogin = async () => {
    loading.value = true;
    error.value = '';
    try {
        await login(username.value, password.value);
        router.push('/');
    } catch (err) {
        error.value = 'Invalid username or password.';
        console.error('Login error:', err);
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
