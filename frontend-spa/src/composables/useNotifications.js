// src/composables/useNotifications.js
import { ref } from 'vue';

// Create a global, reactive state for our notification
const notification = ref({
  show: false,
  title: '',
  message: '',
  type: 'info', // 'info', 'success', 'error'
});

export function useNotifications() {
  const showNotification = (config) => {
    notification.value = {
      show: true,
      title: config.title,
      message: config.message,
      type: config.type || 'info',
    };
    // Automatically hide the notification after a set duration
    const duration = config.duration || 4000;
    setTimeout(() => {
      hideNotification();
    }, duration);
  };

  const hideNotification = () => {
    notification.value.show = false;
  };

  return {
    notification,
    showNotification,
    hideNotification,
  };
}
