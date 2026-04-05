// src/composables/useAuth.js
import { ref, onMounted, computed } from 'vue';
import { jwtDecode } from 'jwt-decode';
import api from '../api/apiService';

// THE FIX: Move state and logout function to the outer scope
// so all functions in this file can access them.
const user = ref(null);
const token = ref(localStorage.getItem('authToken'));

const logout = () => {
  localStorage.removeItem('authToken');
  token.value = null;
  user.value = null;
};

// Helper function to fetch the full user profile
const fetchUserProfile = async () => {
  if (localStorage.getItem('authToken')) {
    try {
      const response = await api.get('/users/profile');
      user.value = response.data.data.user;
    } catch (e) {
      console.error("Could not fetch user profile, logging out:", e);
      logout(); // Now this function can be called correctly
    }
  }
};

export function useAuth() {
  const checkToken = () => {
    const storedToken = localStorage.getItem('authToken');
    token.value = storedToken;
    if (storedToken) {
      try {
        const decoded = jwtDecode(storedToken);
        if (decoded.exp * 1000 > Date.now()) {
          fetchUserProfile();
        } else {
          logout();
        }
      } catch (e) {
        console.error('Invalid token:', e);
        logout();
      }
    } else {
      user.value = null;
    }
  };

  const login = async (username, password) => {
    const response = await api.post('/auth/login', { username, password });
    const newToken = response.data.data.token || response.data.token;
    if (newToken) {
      localStorage.setItem('authToken', newToken);
      await fetchUserProfile();
    } else {
      throw new Error("Login failed: No token received from server.");
    }
    return response;
  };

  onMounted(checkToken);

  return {
    user: computed(() => user.value),
    isLoggedIn: computed(() => !!user.value),
    login,
    logout,
    fetchUserProfile,
  };
}
