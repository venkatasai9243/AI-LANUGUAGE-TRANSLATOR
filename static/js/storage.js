// StorageManager for handling LocalStorage operations

window.StorageManager = {
  // Settings
  getSettings: function() {
    const defaultSettings = {
      theme: 'System Default',
      sourceLang: 'en',
      voiceSpeed: 'Normal',
      autoPlay: false
    };
    const settings = localStorage.getItem('translator_settings');
    return settings ? JSON.parse(settings) : defaultSettings;
  },

  saveSettings: function(settings) {
    localStorage.setItem('translator_settings', JSON.stringify(settings));
  },

  // History
  getHistory: function() {
    const history = localStorage.getItem('translator_history');
    return history ? JSON.parse(history) : [];
  },

  addHistory: function(item) {
    // item: { id, sourceLang, targetLang, sourceText, targetText, timestamp }
    const history = this.getHistory();
    // Prepend new item
    history.unshift(item);
    // Keep max 20 items
    if (history.length > 20) {
      history.length = 20;
    }
    localStorage.setItem('translator_history', JSON.stringify(history));
  },

  clearHistory: function() {
    localStorage.removeItem('translator_history');
  },

  deleteHistoryItem: function(id) {
    let history = this.getHistory();
    history = history.filter(item => item.id !== id);
    localStorage.setItem('translator_history', JSON.stringify(history));
  },

  // Favorites
  getFavorites: function() {
    const favorites = localStorage.getItem('translator_favorites');
    return favorites ? JSON.parse(favorites) : [];
  },

  toggleFavorite: function(item) {
    let favorites = this.getFavorites();
    const existingIndex = favorites.findIndex(f => f.id === item.id);
    
    if (existingIndex >= 0) {
      // Remove
      favorites.splice(existingIndex, 1);
      localStorage.setItem('translator_favorites', JSON.stringify(favorites));
      return false; // un-favorited
    } else {
      // Add
      favorites.unshift(item);
      localStorage.setItem('translator_favorites', JSON.stringify(favorites));
      return true; // favorited
    }
  },

  // Profile Stats
  getProfileStats: function() {
    return {
      totalTranslations: this.getHistory().length,
      favoriteCount: this.getFavorites().length,
      // Just a mock stat for languages used
      languagesUsed: 8
    };
  }
};
