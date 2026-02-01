// Habits Section Logic
const Habits = {
  render() {
    const container = document.getElementById('habits-content');
    if (!container) return;

    container.innerHTML = `
      <div class="habits-header">
        <h2>تتبع العادات الأسبوعية</h2>
        <button class="btn btn-primary" onclick="Habits.showAddForm()">
          <span>➕</span> إضافة عادة جديدة
        </button>
      </div>

      <div id="habit-form-container" class="habit-form-container" style="display: none;">
        ${this.renderHabitForm()}
      </div>

      <div class="weekly-summary">
        <h3>ملخص الأسبوع</h3>
        <div class="summary-stats">
          <div class="stat-item">
            <span class="stat-value">${AppState.getHabitsAchievedThisWeek()}</span>
            <span class="stat-label">عادات محققة</span>
          </div>
          <div class="stat-item">
            <span class="stat-value">${AppState.habits.length}</span>
            <span class="stat-label">إجمالي العادات</span>
          </div>
          <div class="stat-item">
            <span class="stat-value">${this.getTotalCompletedDays()}</span>
            <span class="stat-label">أيام مكتملة</span>
          </div>
        </div>
      </div>

      <div class="habits-list">
        ${this.renderHabitsList()}
      </div>
    `;
  },

  renderHabitForm() {
    return `
      <form id="habit-form" class="habit-form">
        <h3>عادة جديدة</h3>
        
        <div class="form-group">
          <label for="habit-name">اسم العادة *</label>
          <input type="text" id="habit-name" placeholder="مثال: قراءة 30 دقيقة" required>
          <span class="error-message" id="habit-name-error"></span>
        </div>

        <div class="form-group">
          <label for="habit-goal">الهدف الأسبوعي (عدد الأيام) *</label>
          <input type="number" id="habit-goal" min="1" max="7" value="5" required>
          <span class="form-hint">اختر عدد الأيام التي تريد تحقيق هذه العادة فيها أسبوعياً (1-7)</span>
          <span class="error-message" id="habit-goal-error"></span>
        </div>

        <div class="form-actions">
          <button type="submit" class="btn btn-primary">إضافة العادة</button>
          <button type="button" class="btn btn-secondary" onclick="Habits.hideForm()">إلغاء</button>
        </div>
      </form>
    `;
  },

  renderHabitsList() {
    if (AppState.habits.length === 0) {
      return '<div class="empty-state">لم تضف أي عادات بعد. ابدأ بإضافة عادة جديدة!</div>';
    }

    const days = ['الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت', 'الأحد'];

    return AppState.habits.map(habit => {
      const completed = habit.progress.filter(p => p).length;
      const percentage = Math.round((completed / habit.goal) * 100);
      const isAchieved = completed >= habit.goal;

      return `
        <div class="habit-card ${isAchieved ? 'achieved' : ''}">
          <div class="habit-header">
            <div class="habit-info">
              <h4 class="habit-name">${habit.name}</h4>
              <p class="habit-goal">الهدف: ${habit.goal} أيام في الأسبوع</p>
            </div>
            <button class="btn-icon btn-delete" onclick="Habits.deleteHabit(${habit.id})" title="حذف">
              🗑️
            </button>
          </div>

          <div class="habit-progress">
            <div class="progress-info">
              <span class="progress-text">${completed} / ${habit.goal} أيام</span>
              <span class="progress-percentage">${percentage}%</span>
            </div>
            <div class="progress-bar">
              <div class="progress-fill" style="width: ${percentage}%"></div>
            </div>
          </div>

          <div class="habit-tracker">
            ${days.map((day, index) => `
              <button class="day-button ${habit.progress[index] ? 'completed' : ''}"
                      onclick="Habits.toggleDay(${habit.id}, ${index})"
                      title="${day}">
                <span class="day-label">${day.substring(0, 3)}</span>
                <span class="day-check">${habit.progress[index] ? '✓' : ''}</span>
              </button>
            `).join('')}
          </div>

          ${isAchieved ? '<div class="achievement-badge">🎉 تم تحقيق الهدف!</div>' : ''}
        </div>
      `;
    }).join('');
  },

  showAddForm() {
    const container = document.getElementById('habit-form-container');
    container.style.display = 'block';
    container.innerHTML = this.renderHabitForm();
    this.attachFormListeners();
    document.getElementById('habit-name').focus();
  },

  hideForm() {
    const container = document.getElementById('habit-form-container');
    container.style.display = 'none';
  },

  attachFormListeners() {
    const form = document.getElementById('habit-form');
    if (form) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const name = document.getElementById('habit-name').value.trim();
        const goal = parseInt(document.getElementById('habit-goal').value);

        // Validation
        let isValid = true;
        
        if (!name) {
          document.getElementById('habit-name-error').textContent = 'اسم العادة مطلوب';
          isValid = false;
        } else {
          document.getElementById('habit-name-error').textContent = '';
        }

        if (!goal || goal < 1 || goal > 7) {
          document.getElementById('habit-goal-error').textContent = 'الهدف يجب أن يكون بين 1 و 7';
          isValid = false;
        } else {
          document.getElementById('habit-goal-error').textContent = '';
        }

        if (!isValid) return;

        AppState.addHabit({ name, goal });
        this.hideForm();
        this.render();
        showNotification('تمت إضافة العادة بنجاح', 'success');
      });
    }
  },

  toggleDay(habitId, dayIndex) {
    AppState.toggleHabitDay(habitId, dayIndex);
    this.render();
  },

  deleteHabit(habitId) {
    if (confirm('هل أنت متأكد من حذف هذه العادة؟')) {
      AppState.deleteHabit(habitId);
      this.render();
      showNotification('تم حذف العادة بنجاح', 'success');
    }
  },

  getTotalCompletedDays() {
    let total = 0;
    AppState.habits.forEach(habit => {
      total += habit.progress.filter(p => p).length;
    });
    return total;
  }
};