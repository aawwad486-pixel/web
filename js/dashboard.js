// Dashboard Section Logic
const Dashboard = {
  render() {
    const container = document.getElementById('dashboard-content');
    if (!container) return;

    const tasksDueSoon = AppState.getTasksDueSoon().length;
    const completedTasks = AppState.getCompletedTasksCount();
    const totalTasks = AppState.tasks.length;
    const habitsAchieved = AppState.getHabitsAchievedThisWeek();
    const totalHabits = AppState.habits.length;
    const completionPercentage = AppState.getTasksCompletionPercentage();

    container.innerHTML = `
      <div class="dashboard-header">
        <h2>لوحة التحكم</h2>
        <p class="dashboard-subtitle">نظرة عامة على تقدمك اليومي</p>
      </div>

      <div class="summary-cards">
        <div class="summary-card card-blue">
          <div class="card-icon">📋</div>
          <div class="card-content">
            <h3>${tasksDueSoon}</h3>
            <p>مهام قريبة</p>
          </div>
        </div>

        <div class="summary-card card-green">
          <div class="card-icon">✅</div>
          <div class="card-content">
            <h3>${completedTasks}</h3>
            <p>مهام مكتملة</p>
          </div>
        </div>

        <div class="summary-card card-purple">
          <div class="card-icon">🎯</div>
          <div class="card-content">
            <h3>${habitsAchieved}/${totalHabits}</h3>
            <p>عادات محققة</p>
          </div>
        </div>

        <div class="summary-card card-orange">
          <div class="card-icon">📊</div>
          <div class="card-content">
            <h3>${completionPercentage}%</h3>
            <p>نسبة الإنجاز</p>
          </div>
        </div>
      </div>

      <div class="today-section">
        <h3>مهام اليوم</h3>
        <div class="progress-container">
          <div class="progress-bar">
            <div class="progress-fill" style="width: ${completionPercentage}%"></div>
          </div>
          <span class="progress-text">${completionPercentage}% مكتمل</span>
        </div>
        <div id="today-tasks" class="today-tasks-list">
          ${this.renderTodayTasks()}
        </div>
      </div>

      <div class="quick-add-section">
        <h3>إضافة مهمة سريعة</h3>
        <form id="quick-task-form" class="quick-task-form">
          <input type="text" id="quick-task-title" placeholder="عنوان المهمة" required>
          <input type="date" id="quick-task-date" required>
          <button type="submit" class="btn btn-primary">إضافة</button>
        </form>
      </div>
    `;

    this.attachEventListeners();
  },

  renderTodayTasks() {
    const tasks = AppState.getTasksDueSoon();
    
    if (tasks.length === 0) {
      return '<p class="empty-state">لا توجد مهام قريبة 🎉</p>';
    }

    return tasks.map(task => `
      <div class="today-task-item ${task.completed ? 'completed' : ''}" data-task-id="${task.id}">
        <input type="checkbox" ${task.completed ? 'checked' : ''} 
               onchange="Dashboard.toggleTaskFromDashboard(${task.id})">
        <div class="task-info">
          <span class="task-title">${task.title}</span>
          <span class="task-meta">
            <span class="priority priority-${task.priority}">${this.getPriorityText(task.priority)}</span>
            <span class="due-date">${this.formatDate(task.dueDate)}</span>
          </span>
        </div>
      </div>
    `).join('');
  },

  getPriorityText(priority) {
    const priorities = {
      low: 'منخفضة',
      medium: 'متوسطة',
      high: 'عالية'
    };
    return priorities[priority] || priority;
  },

  formatDate(dateString) {
    const date = new Date(dateString);
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    if (date.toDateString() === today.toDateString()) {
      return 'اليوم';
    } else if (date.toDateString() === tomorrow.toDateString()) {
      return 'غداً';
    } else {
      return date.toLocaleDateString('ar-SA', { month: 'short', day: 'numeric' });
    }
  },

  toggleTaskFromDashboard(taskId) {
    AppState.toggleTaskComplete(taskId);
    this.render();
  },

  attachEventListeners() {
    const form = document.getElementById('quick-task-form');
    if (form) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const title = document.getElementById('quick-task-title').value;
        const dueDate = document.getElementById('quick-task-date').value;

        if (title && dueDate) {
          AppState.addTask({
            title,
            dueDate,
            priority: 'medium',
            category: 'General'
          });
          form.reset();
          this.render();
          showNotification('تمت إضافة المهمة بنجاح', 'success');
        }
      });
    }
  }
};