// src/router/index.js
import { createRouter, createWebHistory } from 'vue-router';
import HomeView from '../views/HomeView.vue';
import LoginView from '../views/LoginView.vue';
import RegisterView from '../views/RegisterView.vue';
import LibraryView from '../views/LibraryView.vue';
import AnimeDetailView from '../views/AnimeDetailView.vue';
import ProfileView from '../views/ProfileView.vue';
import AdminView from '../views/AdminView.vue'; // 1. Import AdminView

const routes = [
  {
    path: '/',
    name: 'Home',
    component: HomeView
  },
  {
    path: '/login',
    name: 'Login',
    component: LoginView
  },
  {
    path: '/register',
    name: 'Register',
    component: RegisterView
  },
  {
    path: '/library',
    name: 'Library',
    component: LibraryView,
    meta: { requiresAuth: true }
  },
  {
    path: '/anime/:id',
    name: 'AnimeDetail',
    component: AnimeDetailView,
    props: true
  },
  {
    path: '/profile',
    name: 'Profile',
    component: ProfileView,
    meta: { requiresAuth: true }
  },
  // 2. Add the new admin route
  {
    path: '/admin',
    name: 'Admin',
    component: AdminView,
    meta: { requiresAuth: true, requiresAdmin: true } // Protect this page for admins
  }
];

const router = createRouter({
  history: createWebHistory(),
  routes
});

// Navigation guard to protect routes
router.beforeEach((to, from, next) => {
  const isLoggedIn = !!localStorage.getItem('authToken');
  
  // A simple way to check admin status from the token
  let isAdmin = false;
  if (isLoggedIn) {
    try {
      const token = localStorage.getItem('authToken');
      const decoded = JSON.parse(atob(token.split('.')[1]));
      isAdmin = decoded.is_admin;
    } catch (e) {
      console.error("Error decoding token for admin check", e);
    }
  }

  if (to.matched.some(record => record.meta.requiresAuth) && !isLoggedIn) {
    // Redirect to login page if not authenticated
    next({ name: 'Login' });
  } else if (to.matched.some(record => record.meta.requiresAdmin) && !isAdmin) {
    // If route requires admin and user is not an admin, redirect to home
    next({ name: 'Home' });
  }
  else {
    next(); // Proceed to route
  }
});

export default router;
