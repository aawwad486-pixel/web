// Settings Section Logic
const Settings = {
  render() {
    const container = document.getElementById('settings-content');
    if (!container) return;

    const currentTheme = AppState.settings.theme;

    container.innerHTML = `
      <div class="settings-header">
        <h2>الإعدادات</h2>
      </div>

      <div class="settings-section">
        <h3>المظهر</h3>
        <div class="setting-item">
          <div class="setting-info">
            <label>الوضع الليلي</label>
            <p class="setting-description">تبديل بين الوضع الفاتح والداكن</p>
          </div>
          <label class="theme-toggle">
            <input type="checkbox" ${currentTheme === 'dark' ? 'checked' : ''} 
                   onchange="Settings.toggleTheme()">
            <span class="toggle-slider"></span>
          </label>
        </div>
      </div>

      <div class="settings-section">
        <h3>البيانات</h3>
        <div class="setting-item">
          <div class="setting-info">
            <label>إعادة تعيين البيانات</label>
            <p class="setting-description">حذف جميع المهام والعادات والإعدادات</p>
          </div>
          <button class="btn btn-danger" onclick="Settings.resetData()">
            إعادة تعيين
          </button>
        </div>

        <div class="setting-item">
          <div class="setting-info">
            <label>إحصائيات الاستخدام</label>
            <p class="setting-description">معلومات عن بياناتك المحفوظة</p>
          </div>
          <div class="stats-info">
            <p>📋 ${AppState.tasks.length} مهمة</p>
            <p>🎯 ${AppState.habits.length} عادة</p>
            <p>⭐ ${AppState.favorites.length} مورد مفضل</p>
          </div>
        </div>
      </div>

      <div class="settings-section">
        <h3>حول التطبيق</h3>
        <div class="about-content">
          <h4>StudyBuddy</h4>
          <p class="about-description">
            تطبيق ويب متكامل لمساعدة الطلاب على تنظيم مهامهم الدراسية، تتبع عاداتهم اليومية، 
            والوصول إلى موارد تعليمية مختارة بعناية.
          </p>
          
          <div class="features-list">
            <h5>الميزات الرئيسية:</h5>
            <ul>
              <li>✅ إدارة المهام مع الأولويات والفئات</li>
              <li>🎯 تتبع العادات الأسبوعية</li>
              <li>📚 مكتبة موارد تعليمية</li>
              <li>📊 لوحة تحكم تفاعلية</li>
              <li>🌙 دعم الوضع الليلي</li>
              <li>💾 حفظ البيانات محلياً</li>
            </ul>
          </div>

          <div class="tech-stack">
            <h5>التقنيات المستخدمة:</h5>
            <div class="tech-badges">
              <span class="badge">HTML5</span>
              <span class="badge">CSS3</span>
              <span class="badge">JavaScript</span>
              <span class="badge">localStorage</span>
            </div>
          </div>

          <div class="developer-info">
            <p><strong>المطور:</strong> مشروع برمجة الويب - Front End</p>
            <p><strong>الإصدار:</strong> 1.0.0</p>
            <p><strong>السنة:</strong> 2026</p>
          </div>
        </div>
      </div>
    `;
  },

  toggleTheme() {
    AppState.toggleTheme();
    showNotification('تم تغيير المظهر بنجاح', 'success');
  },

  resetData() {
    AppState.resetAllData();
  }
};