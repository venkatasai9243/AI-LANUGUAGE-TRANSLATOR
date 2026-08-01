document.addEventListener('DOMContentLoaded', () => {
    // ---- Global Profile UI Logic ----
    const userName = localStorage.getItem('user_name') || 'Guest User';
    const initial = userName.charAt(0).toUpperCase();
    
    document.querySelectorAll('.user-name').forEach(el => el.textContent = userName);
    document.querySelectorAll('.user-avatar').forEach(el => el.textContent = initial);

    const logoutBtn = document.getElementById('btn-logout');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', (e) => {
            e.preventDefault();
            localStorage.removeItem('user_name');
            localStorage.removeItem('user_email');
            window.location.href = '/login';
        });
    }

    // ---- Dark Mode Logic ----
    const applyTheme = (isDark) => {
        if (isDark) {
            document.body.classList.add('dark-theme');
        } else {
            document.body.classList.remove('dark-theme');
        }
    };

    // Load initial theme (from Settings if StorageManager exists, or simple localStorage)
    let isDarkMode = false;
    if (window.StorageManager) {
        const settings = window.StorageManager.getSettings();
        if (settings.theme === 'Dark') isDarkMode = true;
    } else {
        isDarkMode = localStorage.getItem('theme_mode') === 'dark';
    }
    applyTheme(isDarkMode);

    const themeBtns = document.querySelectorAll('[aria-label="Toggle theme"]');
    themeBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            isDarkMode = !isDarkMode;
            applyTheme(isDarkMode);
            
            // Save preference
            if (window.StorageManager) {
                const settings = window.StorageManager.getSettings();
                settings.theme = isDarkMode ? 'Dark' : 'Light';
                window.StorageManager.saveSettings(settings);
            } else {
                localStorage.setItem('theme_mode', isDarkMode ? 'dark' : 'light');
            }
        });
    });

  // Initialize Lucide Icons
  if (typeof lucide !== 'undefined') {
    lucide.createIcons();
  }

  // Toast Notification System
  window.showToast = function(message, type = 'success') {
    let container = document.querySelector('.toast-container');
    if (!container) {
      container = document.createElement('div');
      container.className = 'toast-container';
      document.body.appendChild(container);
    }

    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    
    const icon = type === 'success' ? 'check-circle' : 'alert-circle';
    
    toast.innerHTML = `
      <i data-lucide="${icon}" style="color: var(--color-${type})"></i>
      <span>${message}</span>
    `;
    
    container.appendChild(toast);
    lucide.createIcons({ root: toast });
    
    setTimeout(() => {
      toast.style.animation = 'toastSlideIn 0.3s cubic-bezier(0.68, -0.55, 0.265, 1.55) reverse forwards';
      setTimeout(() => toast.remove(), 300);
    }, 3000);
  };
});
