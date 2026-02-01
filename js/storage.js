// localStorage Management
const Storage = {
  KEYS: {
    TASKS: 'studybuddy_tasks',
    HABITS: 'studybuddy_habits',
    FAVORITES: 'studybuddy_favorites',
    SETTINGS: 'studybuddy_settings'
  },

  // Tasks
  getTasks() {
    try {
      const data = localStorage.getItem(this.KEYS.TASKS);
      return data ? JSON.parse(data) : [];
    } catch (e) {
      console.error('Error loading tasks:', e);
      return [];
    }
  },

  saveTasks(tasks) {
    try {
      localStorage.setItem(this.KEYS.TASKS, JSON.stringify(tasks));
    } catch (e) {
      console.error('Error saving tasks:', e);
    }
  },

  // Habits
  getHabits() {
    try {
      const data = localStorage.getItem(this.KEYS.HABITS);
      return data ? JSON.parse(data) : [];
    } catch (e) {
      console.error('Error loading habits:', e);
      return [];
    }
  },

  saveHabits(habits) {
    try {
      localStorage.setItem(this.KEYS.HABITS, JSON.stringify(habits));
    } catch (e) {
      console.error('Error saving habits:', e);
    }
  },

  // Favorites
  getFavorites() {
    try {
      const data = localStorage.getItem(this.KEYS.FAVORITES);
      return data ? JSON.parse(data) : [];
    } catch (e) {
      console.error('Error loading favorites:', e);
      return [];
    }
  },

  saveFavorites(favorites) {
    try {
      localStorage.setItem(this.KEYS.FAVORITES, JSON.stringify(favorites));
    } catch (e) {
      console.error('Error saving favorites:', e);
    }
  },

  // Settings
  getSettings() {
    try {
      const data = localStorage.getItem(this.KEYS.SETTINGS);
      return data ? JSON.parse(data) : { theme: 'light' };
    } catch (e) {
      console.error('Error loading settings:', e);
      return { theme: 'light' };
    }
  },

  saveSettings(settings) {
    try {
      localStorage.setItem(this.KEYS.SETTINGS, JSON.stringify(settings));
    } catch (e) {
      console.error('Error saving settings:', e);
    }
  },

  // Clear all data
  clearAll() {
    try {
      localStorage.removeItem(this.KEYS.TASKS);
      localStorage.removeItem(this.KEYS.HABITS);
      localStorage.removeItem(this.KEYS.FAVORITES);
      // Keep settings
    } catch (e) {
      console.error('Error clearing data:', e);
    }
  }
};