<!-- src/App.vue -->
<template>
  <div id="app-layout">
    <TheNavbar />
    <main class="relative z-10">
      <router-view />
    </main>
    <!-- ADDED: The global notification component -->
    <NotificationToast />
  </div>
</template>

<script setup>
import TheNavbar from './components/TheNavbar.vue';
import NotificationToast from './components/NotificationToast.vue'; // 1. Import the component
</script>

<style>
/* You can add global styles here or in your assets/main.css file */
body {
  background-color: #111827;
  /* bg-gray-900 */
}
</style>
