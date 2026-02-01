// State Management
const AppState = {
  tasks: [],
  habits: [],
  favorites: [],
  settings: {
    theme: 'light'
  },
  currentSection: 'dashboard',
  editingTaskId: null,

  // Initialize state from localStorage
  init() {
    this.tasks = Storage.getTasks();
    this.habits = Storage.getHabits();
    this.favorites = Storage.getFavorites();
    this.settings = Storage.getSettings();
    this.applyTheme();
  },

  // Tasks Methods
  addTask(task) {
    const newTask = {
      id: Date.now(),
      title: task.title,
      description: task.description || '',
      dueDate: task.dueDate,
      priority: task.priority || 'medium',
      category: task.category || 'General',
      completed: false,
      createdAt: Date.now()
    };
    this.tasks.push(newTask);
    Storage.saveTasks(this.tasks);
    return newTask;
  },

  updateTask(id, updates) {
    const index = this.tasks.findIndex(t => t.id === id);
    if (index !== -1) {
      this.tasks[index] = { ...this.tasks[index], ...updates };
      Storage.saveTasks(this.tasks);
      return this.tasks[index];
    }
    return null;
  },

  deleteTask(id) {
    this.tasks = this.tasks.filter(t => t.id !== id);
    Storage.saveTasks(this.tasks);
  },

  toggleTaskComplete(id) {
    const task = this.tasks.find(t => t.id === id);
    if (task) {
      task.completed = !task.completed;
      Storage.saveTasks(this.tasks);
      return task;
    }
    return null;
  },

  getTaskById(id) {
    return this.tasks.find(t => t.id === id);
  },

  // Habits Methods
  addHabit(habit) {
    const newHabit = {
      id: Date.now(),
      name: habit.name,
      goal: habit.goal,
      progress: [false, false, false, false, false, false, false], // 7 days
      weekStartDate: this.getWeekStartDate(),
      createdAt: Date.now()
    };
    this.habits.push(newHabit);
    Storage.saveHabits(this.habits);
    return newHabit;
  },

  deleteHabit(id) {
    this.habits = this.habits.filter(h => h.id !== id);
    Storage.saveHabits(this.habits);
  },

  toggleHabitDay(habitId, dayIndex) {
    const habit = this.habits.find(h => h.id === habitId);
    if (habit) {
      // Check if we need to reset for new week
      if (this.isNewWeek(habit.weekStartDate)) {
        habit.progress = [false, false, false, false, false, false, false];
        habit.weekStartDate = this.getWeekStartDate();
      }
      habit.progress[dayIndex] = !habit.progress[dayIndex];
      Storage.saveHabits(this.habits);
      return habit;
    }
    return null;
  },

  getWeekStartDate() {
    const now = new Date();
    const day = now.getDay();
    const diff = now.getDate() - day + (day === 0 ? -6 : 1); // Monday as start
    const monday = new Date(now.setDate(diff));
    monday.setHours(0, 0, 0, 0);
    return monday.toISOString().split('T')[0];
  },

  isNewWeek(weekStartDate) {
    const currentWeekStart = this.getWeekStartDate();
    return weekStartDate !== currentWeekStart;
  },

  // Favorites Methods
  toggleFavorite(resourceId) {
    const index = this.favorites.indexOf(resourceId);
    if (index === -1) {
      this.favorites.push(resourceId);
    } else {
      this.favorites.splice(index, 1);
    }
    Storage.saveFavorites(this.favorites);
  },

  isFavorite(resourceId) {
    return this.favorites.includes(resourceId);
  },

  // Settings Methods
  toggleTheme() {
    this.settings.theme = this.settings.theme === 'light' ? 'dark' : 'light';
    Storage.saveSettings(this.settings);
    this.applyTheme();
  },

  applyTheme() {
    document.body.classList.toggle('dark', this.settings.theme === 'dark');
  },

  resetAllData() {
    if (confirm('هل أنت متأكد من حذف جميع البيانات؟ لا يمكن التراجع عن هذا الإجراء.')) {
      this.tasks = [];
      this.habits = [];
      this.favorites = [];
      Storage.clearAll();
      alert('تم حذف جميع البيانات بنجاح');
      location.reload();
    }
  },

  // Helper Methods
  getTasksDueToday() {
    const today = new Date().toISOString().split('T')[0];
    return this.tasks.filter(t => !t.completed && t.dueDate === today);
  },

  getTasksDueSoon() {
    const today = new Date();
    const twoDaysLater = new Date(today);
    twoDaysLater.setDate(today.getDate() + 2);
    
    return this.tasks.filter(t => {
      if (t.completed) return false;
      const dueDate = new Date(t.dueDate);
      return dueDate >= today && dueDate <= twoDaysLater;
    });
  },

  getCompletedTasksCount() {
    return this.tasks.filter(t => t.completed).length;
  },

  getTasksCompletionPercentage() {
    if (this.tasks.length === 0) return 0;
    return Math.round((this.getCompletedTasksCount() / this.tasks.length) * 100);
  },

  getHabitsAchievedThisWeek() {
    let achieved = 0;
    this.habits.forEach(habit => {
      const completed = habit.progress.filter(p => p).length;
      if (completed >= habit.goal) achieved++;
    });
    return achieved;
  }
};