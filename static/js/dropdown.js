class CustomDropdown {
    constructor(selectElement) {
        this.nativeSelect = selectElement;
        this.isSearchable = this.nativeSelect.dataset.searchable === 'true';
        this.options = Array.from(this.nativeSelect.options);
        this.isOpen = false;
        
        this.buildUI();
        this.bindEvents();
        
        // Hide native select
        this.nativeSelect.style.display = 'none';
        
        // Insert custom dropdown after native select
        this.nativeSelect.parentNode.insertBefore(this.wrapper, this.nativeSelect.nextSibling);
    }

    buildUI() {
        this.wrapper = document.createElement('div');
        this.wrapper.className = 'custom-select-wrapper';
        this.wrapper.tabIndex = 0; // Make focusable for keyboard navigation

        // Selected option display
        const selectedOption = this.options.find(opt => opt.selected) || this.options[0];
        
        this.trigger = document.createElement('div');
        this.trigger.className = 'custom-select-trigger';
        this.trigger.innerHTML = `
            <span class="selected-text">${this.formatOptionText(selectedOption)}</span>
            <span class="arrow"><i data-lucide="chevron-down"></i></span>
        `;
        
        // Mobile Overlay
        this.overlay = document.createElement('div');
        this.overlay.className = 'dropdown-overlay';

        // Dropdown Panel
        this.panel = document.createElement('div');
        this.panel.className = 'custom-options';
        
        if (this.isSearchable) {
            this.searchContainer = document.createElement('div');
            this.searchContainer.className = 'custom-search-container';
            this.searchContainer.innerHTML = `<input type="text" class="custom-search-input" placeholder="Search...">`;
            this.searchInput = this.searchContainer.querySelector('input');
            this.panel.appendChild(this.searchContainer);
        }

        this.optionsList = document.createElement('div');
        this.optionsList.className = 'custom-options-list';
        
        this.renderOptions(this.options);
        
        this.panel.appendChild(this.optionsList);
        
        this.wrapper.appendChild(this.trigger);
        this.wrapper.appendChild(this.overlay);
        this.wrapper.appendChild(this.panel);
    }

    formatOptionText(option) {
        const icon = option.dataset.icon;
        return icon ? `${icon} ${option.text}` : option.text;
    }

    renderOptions(optionsToRender) {
        this.optionsList.innerHTML = '';
        
        if (optionsToRender.length === 0) {
            this.optionsList.innerHTML = `<div class="custom-option" style="cursor: default; opacity: 0.5;">No results found</div>`;
            return;
        }

        optionsToRender.forEach((option) => {
            const optEl = document.createElement('div');
            optEl.className = 'custom-option';
            if (option.selected) optEl.classList.add('selected');
            optEl.dataset.value = option.value;
            
            optEl.innerHTML = `
                <div class="option-content">
                    ${this.formatOptionText(option)}
                </div>
                <div class="check-icon">
                    <i data-lucide="check" style="width: 16px; height: 16px;"></i>
                </div>
            `;
            
            optEl.addEventListener('click', () => this.selectOption(option.value));
            this.optionsList.appendChild(optEl);
        });
        
        if (typeof lucide !== 'undefined') lucide.createIcons();
    }

    bindEvents() {
        this.trigger.addEventListener('click', () => this.toggle());
        this.overlay.addEventListener('click', () => this.close());
        
        // Click outside to close
        document.addEventListener('click', (e) => {
            if (!this.wrapper.contains(e.target)) {
                this.close();
            }
        });

        // Search logic
        if (this.isSearchable) {
            this.searchInput.addEventListener('input', (e) => {
                const term = e.target.value.toLowerCase();
                const filtered = this.options.filter(opt => opt.text.toLowerCase().includes(term));
                this.renderOptions(filtered);
            });
        }

        // Keyboard navigation
        this.wrapper.addEventListener('keydown', (e) => this.handleKeydown(e));
        
        // Listen to native select changes (e.g. if updated via JS elsewhere)
        this.nativeSelect.addEventListener('change', () => {
            const selectedOption = this.options.find(opt => opt.value === this.nativeSelect.value);
            if (selectedOption) {
                this.trigger.querySelector('.selected-text').innerHTML = this.formatOptionText(selectedOption);
                this.renderOptions(this.options); // Re-render to update selected highlight
            }
        });
    }

    handleKeydown(e) {
        if (!this.isOpen && (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowDown')) {
            e.preventDefault();
            this.open();
            return;
        }
        
        if (this.isOpen) {
            const visibleOptions = Array.from(this.optionsList.querySelectorAll('.custom-option:not([style*="display: none"])'));
            let currentIndex = visibleOptions.findIndex(opt => opt.classList.contains('highlighted'));
            
            if (currentIndex === -1) {
                currentIndex = visibleOptions.findIndex(opt => opt.classList.contains('selected'));
            }

            switch(e.key) {
                case 'Escape':
                    this.close();
                    this.wrapper.focus();
                    break;
                case 'ArrowDown':
                    e.preventDefault();
                    if (currentIndex < visibleOptions.length - 1) {
                        this.highlightOption(visibleOptions, currentIndex + 1);
                    }
                    break;
                case 'ArrowUp':
                    e.preventDefault();
                    if (currentIndex > 0) {
                        this.highlightOption(visibleOptions, currentIndex - 1);
                    }
                    break;
                case 'Enter':
                    e.preventDefault();
                    if (currentIndex >= 0 && currentIndex < visibleOptions.length) {
                        this.selectOption(visibleOptions[currentIndex].dataset.value);
                        this.wrapper.focus();
                    }
                    break;
            }
        }
    }
    
    highlightOption(elements, index) {
        elements.forEach(el => el.classList.remove('highlighted'));
        const target = elements[index];
        if (target) {
            target.classList.add('highlighted');
            target.scrollIntoView({ block: 'nearest' });
        }
    }

    selectOption(value) {
        // Update native select
        this.nativeSelect.value = value;
        // Trigger native change event for other scripts to catch
        this.nativeSelect.dispatchEvent(new Event('change', { bubbles: true }));
        
        // Update UI
        this.options.forEach(opt => {
            opt.selected = (opt.value === value);
        });
        
        const selectedOption = this.options.find(opt => opt.value === value);
        this.trigger.querySelector('.selected-text').innerHTML = this.formatOptionText(selectedOption);
        
        this.close();
        this.renderOptions(this.options); // Refresh highlights
    }

    toggle() {
        this.isOpen ? this.close() : this.open();
    }

    open() {
        // Close other dropdowns
        document.querySelectorAll('.custom-select-wrapper.open').forEach(el => {
            if (el !== this.wrapper) el.classList.remove('open');
        });
        
        this.wrapper.classList.add('open');
        this.isOpen = true;
        
        if (this.isSearchable) {
            this.searchInput.value = '';
            this.renderOptions(this.options); // Reset list
            setTimeout(() => this.searchInput.focus(), 50);
        }
    }

    close() {
        this.wrapper.classList.remove('open');
        this.isOpen = false;
    }
}

// Auto-initialize all selects marked with a class (or you can do it manually per page)
// We'll initialize it in a global way
document.addEventListener('DOMContentLoaded', () => {
    // Convert native language selects
    const langSelects = document.querySelectorAll('.lang-select');
    langSelects.forEach(select => new CustomDropdown(select));
    
    // Convert settings selects
    const settingsSelects = document.querySelectorAll('.settings-select');
    settingsSelects.forEach(select => new CustomDropdown(select));
});
