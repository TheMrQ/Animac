<template>
    <nav class="bg-gray-800/80 backdrop-blur-md shadow-lg sticky top-0 z-50 border-b border-gray-700">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div class="flex items-center justify-between h-16">
                <!-- Logo and Home Link -->
                <div class="flex-shrink-0">
                    <router-link to="/" @click="handleLogoClick"
                        class="flex items-center space-x-3 text-white text-2xl font-bold tracking-wider hover:text-blue-400 transition-colors">
                        <svg class="h-8 w-8 text-blue-500" xmlns="http://www.w3.org/2000/svg" fill="none"
                            viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round"
                                d="M15.59 14.37a6 6 0 01-5.84 7.38v-4.82m5.84-2.56a12.02 12.02 0 00-5.84 0m5.84 0a12.02 12.02 0 01-5.84 0m-5.84 0a12.02 12.02 0 005.84 0m-5.84 0a6 6 0 01-7.38-5.84m13.22 0a6 6 0 00-7.38 5.84m7.38 0a6 6 0 015.84 2.56m-5.84-2.56a12.02 12.02 0 015.84 0m-5.84 0a12.02 12.02 0 00-5.84 0" />
                        </svg>
                        <span>Animac</span>
                    </router-link>
                </div>

                <!-- Right side of the Navbar -->
                <div class="flex items-center">
                    <!-- Desktop Navigation Links -->
                    <div class="hidden md:flex items-center">
                        <div class="ml-10 flex items-baseline space-x-4">
                            <router-link to="/"
                                class="text-gray-300 hover:text-white px-3 py-2 rounded-md text-sm font-medium transition-colors relative after:content-[''] after:absolute after:left-0 after:bottom-0 after:w-full after:h-0.5 after:bg-blue-500 after:scale-x-0 after:origin-left after:transition-transform"
                                active-class="text-white after:scale-x-100">
                                Home
                            </router-link>

                            <template v-if="isLoggedIn">
                                <router-link to="/library"
                                    class="text-gray-300 hover:text-white px-3 py-2 rounded-md text-sm font-medium transition-colors relative after:content-[''] after:absolute after:left-0 after:bottom-0 after:w-full after:h-0.5 after:bg-blue-500 after:scale-x-0 after:origin-left after:transition-transform"
                                    active-class="text-white after:scale-x-100">
                                    My Library
                                </router-link>
                            </template>

                            <template v-if="!isLoggedIn">
                                <router-link to="/login"
                                    class="text-gray-300 hover:text-white px-3 py-2 rounded-md text-sm font-medium transition-colors relative after:content-[''] after:absolute after:left-0 after:bottom-0 after:w-full after:h-0.5 after:bg-blue-500 after:scale-x-0 after:origin-left after:transition-transform"
                                    active-class="text-white after:scale-x-100">
                                    Login
                                </router-link>
                                <router-link to="/register"
                                    class="text-gray-300 hover:text-white px-3 py-2 rounded-md text-sm font-medium transition-colors relative after:content-[''] after:absolute after:left-0 after:bottom-0 after:w-full after:h-0.5 after:bg-blue-500 after:scale-x-0 after:origin-left after:transition-transform"
                                    active-class="text-white after:scale-x-100">
                                    Register
                                </router-link>
                            </template>
                        </div>
                    </div>

                    <!-- User Profile Dropdown (Desktop only) -->
                    <div v-if="isLoggedIn && user" class="hidden md:block ml-4 relative">
                        <div>
                            <button @click="toggleDropdown"
                                class="max-w-xs bg-gray-800 rounded-full flex items-center text-sm focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-800 focus:ring-white">
                                <span class="sr-only">Open user menu</span>
                                <div class="h-8 w-8 rounded-full"
                                    :class="{ 'ring-2 ring-offset-2 ring-offset-gray-800 ring-red-500': user.is_admin }">
                                    <img v-if="isValidAvatar && !avatarError"
                                        class="h-full w-full rounded-full object-cover" :src="user.avatar_url"
                                        alt="User Avatar" @error="onAvatarError">
                                    <div v-else
                                        class="h-full w-full rounded-full bg-blue-500 flex items-center justify-center text-white font-bold">
                                        {{ user.username.charAt(0).toUpperCase() }}
                                    </div>
                                </div>
                            </button>
                        </div>
                        <transition enter-active-class="transition ease-out duration-100"
                            enter-from-class="transform opacity-0 scale-95"
                            enter-to-class="transform opacity-100 scale-100"
                            leave-active-class="transition ease-in duration-75"
                            leave-from-class="transform opacity-100 scale-100"
                            leave-to-class="transform opacity-0 scale-95">
                            <div v-if="dropdownOpen"
                                class="origin-top-right absolute right-0 mt-2 w-48 rounded-md shadow-lg py-1 bg-white ring-1 ring-black ring-opacity-5 focus:outline-none">
                                <div class="px-4 py-2 text-sm text-gray-700 border-b">
                                    Signed in as <strong>{{ user.username }}</strong>
                                </div>
                                <router-link to="/profile" @click="toggleDropdown"
                                    class="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">Your
                                    Profile</router-link>
                                <router-link v-if="user.is_admin" to="/admin" @click="toggleDropdown"
                                    class="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">Admin
                                    Panel</router-link>
                                <a href="#" @click.prevent="handleLogout"
                                    class="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">Sign out</a>
                            </div>
                        </transition>
                    </div>

                    <!-- MOBILE MENU BUTTON (Avatar or Hamburger) -->
                    <div class="md:hidden flex items-center ml-4">
                        <button @click="toggleMobileMenu" class="text-gray-300 hover:text-white focus:outline-none">
                            <!-- Show Avatar if logged in -->
                            <div v-if="isLoggedIn && user" class="h-8 w-8 rounded-full"
                                :class="{ 'ring-2 ring-offset-2 ring-offset-gray-800 ring-red-500': user.is_admin }">
                                <img v-if="isValidAvatar && !avatarError"
                                    class="h-full w-full rounded-full object-cover" :src="user.avatar_url"
                                    alt="User Avatar" @error="onAvatarError">
                                <div v-else
                                    class="h-full w-full rounded-full bg-blue-500 flex items-center justify-center text-white font-bold">
                                    {{ user.username.charAt(0).toUpperCase() }}
                                </div>
                            </div>
                            <!-- Show Hamburger if not logged in -->
                            <svg v-else class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                                    d="M4 6h16M4 12h16m-7 6h7" />
                            </svg>
                        </button>
                    </div>
                </div>
            </div>
        </div>

        <!-- MOBILE MENU DROPDOWN -->
        <transition enter-active-class="transition ease-out duration-200"
            enter-from-class="transform opacity-0 scale-95" enter-to-class="transform opacity-100 scale-100"
            leave-active-class="transition ease-in duration-75" leave-from-class="transform opacity-100 scale-100"
            leave-to-class="transform opacity-0 scale-95">
            <div v-if="isMobileMenuOpen" class="md:hidden">
                <div class="px-2 pt-2 pb-3 space-y-1 sm:px-3">
                    <router-link to="/" @click="closeMobileMenu"
                        class="text-gray-300 hover:text-white block px-3 py-2 rounded-md text-base font-medium"
                        active-class="bg-gray-700 text-white">Home</router-link>

                    <template v-if="isLoggedIn">
                        <router-link to="/library" @click="closeMobileMenu"
                            class="text-gray-300 hover:text-white block px-3 py-2 rounded-md text-base font-medium"
                            active-class="bg-gray-700 text-white">My Library</router-link>
                        <router-link to="/profile" @click="closeMobileMenu"
                            class="text-gray-300 hover:text-white block px-3 py-2 rounded-md text-base font-medium"
                            active-class="bg-gray-700 text-white">Your Profile</router-link>
                        <router-link v-if="user.is_admin" to="/admin" @click="closeMobileMenu"
                            class="text-gray-300 hover:text-white block px-3 py-2 rounded-md text-base font-medium"
                            active-class="bg-gray-700 text-white">Admin Panel</router-link>
                        <a href="#" @click.prevent="handleLogout"
                            class="text-gray-300 hover:text-white block px-3 py-2 rounded-md text-base font-medium">Sign
                            out</a>
                    </template>

                    <template v-if="!isLoggedIn">
                        <router-link to="/login" @click="closeMobileMenu"
                            class="text-gray-300 hover:text-white block px-3 py-2 rounded-md text-base font-medium"
                            active-class="bg-gray-700 text-white">Login</router-link>
                        <router-link to="/register" @click="closeMobileMenu"
                            class="text-gray-300 hover:text-white block px-3 py-2 rounded-md text-base font-medium"
                            active-class="bg-gray-700 text-white">Register</router-link>
                    </template>
                </div>
            </div>
        </transition>
    </nav>
</template>

<script setup>
import { ref, computed, watch } from 'vue';
import { useRouter } from 'vue-router';
import { useAuth } from '../composables/useAuth';
import { useAppState } from '../composables/useAppState';

const { isLoggedIn, user, logout } = useAuth();
const { searchQuery } = useAppState();
const router = useRouter();
const dropdownOpen = ref(false);
const avatarError = ref(false);
const isMobileMenuOpen = ref(false);

const isValidAvatar = computed(() => {
    return user.value?.avatar_url && user.value.avatar_url.startsWith('http');
});

watch(user, () => {
    avatarError.value = false;
});

const onAvatarError = () => {
    avatarError.value = true;
};

const toggleDropdown = () => {
    dropdownOpen.value = !dropdownOpen.value;
};

const toggleMobileMenu = () => {
    isMobileMenuOpen.value = !isMobileMenuOpen.value;
}

const closeMobileMenu = () => {
    isMobileMenuOpen.value = false;
}

const handleLogout = () => {
    logout();
    dropdownOpen.value = false;
    isMobileMenuOpen.value = false;
    router.push('/');
};

const handleLogoClick = () => {
    searchQuery.value = '';
    closeMobileMenu();
};
</script>
