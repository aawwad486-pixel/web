// Tasks Section Logic
const Tasks = {
  currentFilter: 'all',
  currentCategory: 'all',
  currentSort: 'date',

  render() {
    const container = document.getElementById('tasks-content');
    if (!container) return;

    container.innerHTML = `
      <div class="tasks-header">
        <h2>إدارة المهام</h2>
        <button class="btn btn-primary" onclick="Tasks.showAddForm()">
          <span>➕</span> إضافة مهمة جديدة
        </button>
      </div>

      <div id="task-form-container" class="task-form-container" style="display: none;">
        ${this.renderTaskForm()}
      </div>

      <div class="tasks-controls">
        <div class="filter-group">
          <label>التصفية:</label>
          <select id="filter-status" onchange="Tasks.handleFilterChange()">
            <option value="all">الكل</option>
            <option value="active">نشطة</option>
            <option value="completed">مكتملة</option>
          </select>
          
          <select id="filter-category" onchange="Tasks.handleCategoryChange()">
            <option value="all">جميع الفئات</option>
            ${this.getCategories().map(cat => `<option value="${cat}">${cat}</option>`).join('')}
          </select>
        </div>

        <div class="sort-group">
          <label>الترتيب:</label>
          <select id="sort-by" onchange="Tasks.handleSortChange()">
            <option value="date">حسب التاريخ</option>
            <option value="priority">حسب الأولوية</option>
          </select>
        </div>
      </div>

      <div id="tasks-list" class="tasks-list">
        ${this.renderTasksList()}
      </div>
    `;
  },

  renderTaskForm() {
    const isEditing = AppState.editingTaskId !== null;
    const task = isEditing ? AppState.getTaskById(AppState.editingTaskId) : null;

    return `
      <form id="task-form" class="task-form">
        <h3>${isEditing ? 'تعديل المهمة' : 'مهمة جديدة'}</h3>
        
        <div class="form-group">
          <label for="task-title">العنوان *</label>
          <input type="text" id="task-title" value="${task ? task.title : ''}" required>
          <span class="error-message" id="title-error"></span>
        </div>

        <div class="form-group">
          <label for="task-description">الوصف</label>
          <textarea id="task-description" rows="3">${task ? task.description : ''}</textarea>
        </div>

        <div class="form-row">
          <div class="form-group">
            <label for="task-date">تاريخ الاستحقاق *</label>
            <input type="date" id="task-date" value="${task ? task.dueDate : ''}" required>
            <span class="error-message" id="date-error"></span>
          </div>

          <div class="form-group">
            <label for="task-priority">الأولوية</label>
            <select id="task-priority">
              <option value="low" ${task && task.priority === 'low' ? 'selected' : ''}>منخفضة</option>
              <option value="medium" ${task && task.priority === 'medium' ? 'selected' : ''}>متوسطة</option>
              <option value="high" ${task && task.priority === 'high' ? 'selected' : ''}>عالية</option>
            </select>
          </div>
        </div>

        <div class="form-group">
          <label for="task-category">الفئة</label>
          <input type="text" id="task-category" value="${task ? task.category : 'General'}" 
                 placeholder="مثال: دراسة، عمل، شخصي">
        </div>

        <div class="form-actions">
          <button type="submit" class="btn btn-primary">
            ${isEditing ? 'حفظ التعديلات' : 'إضافة المهمة'}
          </button>
          <button type="button" class="btn btn-secondary" onclick="Tasks.hideForm()">إلغاء</button>
        </div>
      </form>
    `;
  },

  renderTasksList() {
    let tasks = [...AppState.tasks];

    // Apply filters
    if (this.currentFilter === 'active') {
      tasks = tasks.filter(t => !t.completed);
    } else if (this.currentFilter === 'completed') {
      tasks = tasks.filter(t => t.completed);
    }

    if (this.currentCategory !== 'all') {
      tasks = tasks.filter(t => t.category === this.currentCategory);
    }

    // Apply sorting
    if (this.currentSort === 'date') {
      tasks.sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate));
    } else if (this.currentSort === 'priority') {
      const priorityOrder = { high: 0, medium: 1, low: 2 };
      tasks.sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority]);
    }

    if (tasks.length === 0) {
      return '<div class="empty-state">لا توجد مهام لعرضها</div>';
    }

    return tasks.map(task => `
      <div class="task-card ${task.completed ? 'completed' : ''}" data-task-id="${task.id}">
        <div class="task-card-header">
          <div class="task-checkbox">
            <input type="checkbox" ${task.completed ? 'checked' : ''} 
                   onchange="Tasks.toggleComplete(${task.id})">
          </div>
          <div class="task-main">
            <h4 class="task-title">${task.title}</h4>
            ${task.description ? `<p class="task-description">${task.description}</p>` : ''}
          </div>
          <div class="task-actions">
            <button class="btn-icon" onclick="Tasks.editTask(${task.id})" title="تعديل">
              ✏️
            </button>
            <button class="btn-icon" onclick="Tasks.deleteTask(${task.id})" title="حذف">
              🗑️
            </button>
          </div>
        </div>
        <div class="task-card-footer">
          <span class="task-priority priority-${task.priority}">
            ${this.getPriorityText(task.priority)}
          </span>
          <span class="task-category">${task.category}</span>
          <span class="task-date ${this.isOverdue(task.dueDate) && !task.completed ? 'overdue' : ''}">
            📅 ${this.formatDate(task.dueDate)}
          </span>
        </div>
      </div>
    `).join('');
  },

  showAddForm() {
    AppState.editingTaskId = null;
    const container = document.getElementById('task-form-container');
    container.style.display = 'block';
    container.innerHTML = this.renderTaskForm();
    this.attachFormListeners();
    document.getElementById('task-title').focus();
  },

  hideForm() {
    AppState.editingTaskId = null;
    const container = document.getElementById('task-form-container');
    container.style.display = 'none';
  },

  editTask(taskId) {
    AppState.editingTaskId = taskId;
    const container = document.getElementById('task-form-container');
    container.style.display = 'block';
    container.innerHTML = this.renderTaskForm();
    this.attachFormListeners();
  },

  deleteTask(taskId) {
    if (confirm('هل أنت متأكد من حذف هذه المهمة؟')) {
      AppState.deleteTask(taskId);
      this.render();
      showNotification('تم حذف المهمة بنجاح', 'success');
    }
  },

  toggleComplete(taskId) {
    AppState.toggleTaskComplete(taskId);
    this.render();
  },

  attachFormListeners() {
    const form = document.getElementById('task-form');
    if (form) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const title = document.getElementById('task-title').value.trim();
        const description = document.getElementById('task-description').value.trim();
        const dueDate = document.getElementById('task-date').value;
        const priority = document.getElementById('task-priority').value;
        const category = document.getElementById('task-category').value.trim() || 'General';

        // Validation
        let isValid = true;
        
        if (!title) {
          document.getElementById('title-error').textContent = 'العنوان مطلوب';
          isValid = false;
        } else {
          document.getElementById('title-error').textContent = '';
        }

        if (!dueDate) {
          document.getElementById('date-error').textContent = 'التاريخ مطلوب';
          isValid = false;
        } else {
          document.getElementById('date-error').textContent = '';
        }

        if (!isValid) return;

        const taskData = { title, description, dueDate, priority, category };

        if (AppState.editingTaskId) {
          AppState.updateTask(AppState.editingTaskId, taskData);
          showNotification('تم تحديث المهمة بنجاح', 'success');
        } else {
          AppState.addTask(taskData);
          showNotification('تمت إضافة المهمة بنجاح', 'success');
        }

        this.hideForm();
        this.render();
      });
    }
  },

  handleFilterChange() {
    this.currentFilter = document.getElementById('filter-status').value;
    document.getElementById('tasks-list').innerHTML = this.renderTasksList();
  },

  handleCategoryChange() {
    this.currentCategory = document.getElementById('filter-category').value;
    document.getElementById('tasks-list').innerHTML = this.renderTasksList();
  },

  handleSortChange() {
    this.currentSort = document.getElementById('sort-by').value;
    document.getElementById('tasks-list').innerHTML = this.renderTasksList();
  },

  getCategories() {
    const categories = new Set(AppState.tasks.map(t => t.category));
    return Array.from(categories).sort();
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
    return date.toLocaleDateString('ar-SA', { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });
  },

  isOverdue(dateString) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const dueDate = new Date(dateString);
    return dueDate < today;
  }
};