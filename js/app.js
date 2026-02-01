// Main Application Logic
const App = {
  init() {
    // Initialize state
    AppState.init();

    // Setup navigation
    this.setupNavigation();

    // Load initial section
    this.navigateToSection('dashboard');

    // Initialize resources
    Resources.init();

    // Setup mobile menu
    this.setupMobileMenu();

    // Listen for hash changes
    window.addEventListener('hashchange', () => {
      const hash = window.location.hash.substring(1);
      if (hash) {
        this.navigateToSection(hash);
      }
    });

    // Check for hash on load
    const initialHash = window.location.hash.substring(1);
    if (initialHash) {
      this.navigateToSection(initialHash);
    }
  },

  setupNavigation() {
    const navLinks = document.querySelectorAll('.nav-link');
    navLinks.forEach(link => {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        const section = link.getAttribute('data-section');
        this.navigateToSection(section);
        
        // Close mobile menu if open
        const nav = document.querySelector('.main-nav');
        if (nav.classList.contains('active')) {
          nav.classList.remove('active');
        }
      });
    });
  },

  navigateToSection(sectionName) {
    // Hide all sections
    const sections = document.querySelectorAll('.app-section');
    sections.forEach(section => {
      section.classList.remove('active');
    });

    // Show target section
    const targetSection = document.getElementById(`${sectionName}-section`);
    if (targetSection) {
      targetSection.classList.add('active');
    }

    // Update active nav link
    const navLinks = document.querySelectorAll('.nav-link');
    navLinks.forEach(link => {
      link.classList.remove('active');
      if (link.getAttribute('data-section') === sectionName) {
        link.classList.add('active');
      }
    });

    // Update URL hash
    window.location.hash = sectionName;

    // Render section content
    this.renderSection(sectionName);

    // Update app state
    AppState.currentSection = sectionName;
  },

  renderSection(sectionName) {
    switch(sectionName) {
      case 'dashboard':
        Dashboard.render();
        break;
      case 'tasks':
        Tasks.render();
        break;
      case 'habits':
        Habits.render();
        break;
      case 'resources':
        Resources.render();
        break;
      case 'settings':
        Settings.render();
        break;
    }
  },

  setupMobileMenu() {
    const menuToggle = document.querySelector('.menu-toggle');
    const mainNav = document.querySelector('.main-nav');

    if (menuToggle) {
      menuToggle.addEventListener('click', () => {
        mainNav.classList.toggle('active');
      });
    }

    // Close menu when clicking outside
    document.addEventListener('click', (e) => {
      if (!e.target.closest('.app-header') && mainNav.classList.contains('active')) {
        mainNav.classList.remove('active');
      }
    });
  }
};

// Notification Helper
function showNotification(message, type = 'info') {
  const notification = document.createElement('div');
  notification.className = `notification notification-${type}`;
  notification.textContent = message;
  
  document.body.appendChild(notification);
  
  setTimeout(() => {
    notification.classList.add('show');
  }, 10);
  
  setTimeout(() => {
    notification.classList.remove('show');
    setTimeout(() => {
      notification.remove();
    }, 300);
  }, 3000);
}

// Initialize app when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  App.init();
});