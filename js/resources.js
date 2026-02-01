// Resources Section Logic
const Resources = {
  allResources: [],
  filteredResources: [],
  isLoading: false,
  error: null,

  async init() {
    await this.loadResources();
  },

  async loadResources() {
    this.isLoading = true;
    this.render();

    try {
      const response = await fetch('resources.json');
      if (!response.ok) {
        throw new Error('فشل تحميل الموارد');
      }
      this.allResources = await response.json();
      this.filteredResources = [...this.allResources];
      this.isLoading = false;
      this.error = null;
    } catch (error) {
      console.error('Error loading resources:', error);
      this.isLoading = false;
      this.error = error.message;
    }

    this.render();
  },

  render() {
    const container = document.getElementById('resources-content');
    if (!container) return;

    container.innerHTML = `
      <div class="resources-header">
        <h2>الموارد التعليمية</h2>
        <p class="resources-subtitle">مجموعة من أفضل المصادر التعليمية المختارة</p>
      </div>

      <div class="resources-controls">
        <div class="search-box">
          <input type="text" id="resource-search" placeholder="ابحث عن مورد..." 
                 oninput="Resources.handleSearch()">
          <span class="search-icon">🔍</span>
        </div>

        <div class="filter-box">
          <select id="category-filter" onchange="Resources.handleCategoryFilter()">
            <option value="all">جميع الفئات</option>
            ${this.getCategories().map(cat => `<option value="${cat}">${cat}</option>`).join('')}
          </select>
        </div>

        <div class="favorites-toggle">
          <label>
            <input type="checkbox" id="show-favorites" onchange="Resources.handleFavoritesToggle()">
            <span>المفضلة فقط ⭐</span>
          </label>
        </div>
      </div>

      <div class="resources-list">
        ${this.renderResourcesList()}
      </div>
    `;
  },

  renderResourcesList() {
    if (this.isLoading) {
      return '<div class="loading-state">جاري تحميل الموارد...</div>';
    }

    if (this.error) {
      return `<div class="error-state">❌ ${this.error}</div>`;
    }

    if (this.filteredResources.length === 0) {
      return '<div class="empty-state">لم يتم العثور على موارد</div>';
    }

    return this.filteredResources.map(resource => {
      const isFavorite = AppState.isFavorite(resource.id);
      
      return `
        <div class="resource-card" data-resource-id="${resource.id}">
          <div class="resource-header">
            <h4 class="resource-title">${resource.title}</h4>
            <button class="btn-favorite ${isFavorite ? 'active' : ''}" 
                    onclick="Resources.toggleFavorite(${resource.id})"
                    title="${isFavorite ? 'إزالة من المفضلة' : 'إضافة للمفضلة'}">
              ${isFavorite ? '⭐' : '☆'}
            </button>
          </div>
          
          <p class="resource-description">${resource.description}</p>
          
          <div class="resource-footer">
            <span class="resource-category">${resource.category}</span>
            <a href="${resource.link}" target="_blank" rel="noopener noreferrer" 
               class="btn btn-link">
              زيارة الموقع 🔗
            </a>
          </div>
        </div>
      `;
    }).join('');
  },

  handleSearch() {
    const searchTerm = document.getElementById('resource-search').value.toLowerCase();
    const categoryFilter = document.getElementById('category-filter').value;
    const showFavorites = document.getElementById('show-favorites').checked;

    this.applyFilters(searchTerm, categoryFilter, showFavorites);
  },

  handleCategoryFilter() {
    const searchTerm = document.getElementById('resource-search').value.toLowerCase();
    const categoryFilter = document.getElementById('category-filter').value;
    const showFavorites = document.getElementById('show-favorites').checked;

    this.applyFilters(searchTerm, categoryFilter, showFavorites);
  },

  handleFavoritesToggle() {
    const searchTerm = document.getElementById('resource-search').value.toLowerCase();
    const categoryFilter = document.getElementById('category-filter').value;
    const showFavorites = document.getElementById('show-favorites').checked;

    this.applyFilters(searchTerm, categoryFilter, showFavorites);
  },

  applyFilters(searchTerm, category, showFavorites) {
    this.filteredResources = this.allResources.filter(resource => {
      const matchesSearch = !searchTerm || 
        resource.title.toLowerCase().includes(searchTerm) ||
        resource.description.toLowerCase().includes(searchTerm);
      
      const matchesCategory = category === 'all' || resource.category === category;
      
      const matchesFavorites = !showFavorites || AppState.isFavorite(resource.id);

      return matchesSearch && matchesCategory && matchesFavorites;
    });

    document.querySelector('.resources-list').innerHTML = this.renderResourcesList();
  },

  toggleFavorite(resourceId) {
    AppState.toggleFavorite(resourceId);
    
    // Update only the favorite button
    const card = document.querySelector(`[data-resource-id="${resourceId}"]`);
    if (card) {
      const btn = card.querySelector('.btn-favorite');
      const isFavorite = AppState.isFavorite(resourceId);
      btn.classList.toggle('active', isFavorite);
      btn.textContent = isFavorite ? '⭐' : '☆';
      btn.title = isFavorite ? 'إزالة من المفضلة' : 'إضافة للمفضلة';
    }

    // If showing favorites only, re-render
    const showFavorites = document.getElementById('show-favorites').checked;
    if (showFavorites) {
      this.handleFavoritesToggle();
    }
  },

  getCategories() {
    const categories = new Set(this.allResources.map(r => r.category));
    return Array.from(categories).sort();
  }
};