/**
 * ============================================================
 * HP_ART — Theme (Dark / Light Mode)
 * Author: Hirusha Praveen
 * Description: Dark/light mode toggle with localStorage
 * persistence, system preference detection, and smooth
 * transitions between themes.
 * Dependencies: utils.js
 * ============================================================
 */

(function(global) {
    'use strict';

    // ============================================================
    // DOM REFS
    // ============================================================
    const themeToggle = document.getElementById('themeToggle');
    const themeIcon = document.getElementById('themeIcon');
    const themeLabel = document.getElementById('themeLabel');

    // ============================================================
    // CONSTANTS
    // ============================================================
    const STORAGE_KEY = 'hp-art-theme';
    const THEME_DARK = 'dark';
    const THEME_LIGHT = 'light';

    // ============================================================
    // STATE
    // ============================================================
    let currentTheme = THEME_DARK;
    let isTransitioning = false;

    // ============================================================
    // PRIVATE FUNCTIONS
    // ============================================================

    /**
     * Get the system theme preference
     * @returns {string} 'dark' or 'light'
     */
    function getSystemTheme() {
        if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
            return THEME_DARK;
        }
        return THEME_LIGHT;
    }

    /**
     * Set the theme
     * @param {string} theme - 'dark' or 'light'
     * @param {boolean} save - Whether to save to localStorage
     */
    function setTheme(theme, save) {
        if (isTransitioning) return;
        isTransitioning = true;

        currentTheme = theme;

        // Apply theme to html element
        if (theme === THEME_LIGHT) {
            document.documentElement.setAttribute('data-theme', THEME_LIGHT);
        } else {
            document.documentElement.removeAttribute('data-theme');
        }

        // Update toggle UI
        updateToggleUI(theme);

        // Save preference
        if (save !== false) {
            HP.Utils.setStorage(STORAGE_KEY, theme);
        }

        // Dispatch event for other modules
        document.dispatchEvent(new CustomEvent('theme:changed', {
            detail: { theme: theme }
        }));

        setTimeout(function() {
            isTransitioning = false;
        }, 500);

        console.log('🎨 Theme changed to:', theme);
    }

    /**
     * Toggle between dark and light modes
     */
    function toggleTheme() {
        const newTheme = currentTheme === THEME_DARK ? THEME_LIGHT : THEME_DARK;
        setTheme(newTheme);
    }

    /**
     * Update the toggle button UI
     * @param {string} theme - Current theme
     */
    function updateToggleUI(theme) {
        if (!themeToggle) return;

        // Update icon
        if (themeIcon) {
            if (theme === THEME_DARK) {
                themeIcon.className = 'fa-regular fa-moon';
            } else {
                themeIcon.className = 'fa-regular fa-sun';
            }
        }

        // Update label
        if (themeLabel) {
            themeLabel.textContent = theme === THEME_DARK ? 'Dark' : 'Light';
        }

        // Update ARIA state
        themeToggle.setAttribute('aria-checked', theme === THEME_LIGHT ? 'true' : 'false');
    }

    /**
     * Initialize theme from stored preference or system preference
     */
    function initTheme() {
        // Check localStorage first
        const stored = HP.Utils.getStorage(STORAGE_KEY);
        if (stored) {
            setTheme(stored, false);
            return;
        }

        // Fallback to system preference
        const systemTheme = getSystemTheme();
        setTheme(systemTheme, true);
    }

    /**
     * Handle system theme preference changes
     * @param {MediaQueryListEvent} event - Media query change event
     */
    function handleSystemThemeChange(event) {
        // Only apply system preference if user hasn't saved a preference
        const stored = HP.Utils.getStorage(STORAGE_KEY);
        if (!stored) {
            const newTheme = event.matches ? THEME_DARK : THEME_LIGHT;
            setTheme(newTheme, false);
        }
    }

    /**
     * Handle keyboard events for the toggle button
     * @param {KeyboardEvent} event - Keyboard event
     */
    function handleKeydown(event) {
        if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            toggleTheme();
        }
    }

    // ============================================================
    // PUBLIC API
    // ============================================================

    const Theme = {

        /**
         * Initialize the theme module
         */
        init: function() {
            // Check if toggle button exists
            if (!themeToggle) {
                console.warn('⚠️ Theme: No toggle button found.');
                // Still initialize with system preference
                const systemTheme = getSystemTheme();
                setTheme(systemTheme, true);
                console.log('✅ Theme initialized (no toggle).');
                return;
            }

            // Set initial ARIA state
            themeToggle.setAttribute('role', 'switch');
            themeToggle.setAttribute('aria-label', 'Toggle theme');

            // Initialize theme
            initTheme();

            // Event listeners
            themeToggle.addEventListener('click', toggleTheme);
            themeToggle.addEventListener('keydown', handleKeydown);

            // Listen for system theme changes
            const darkModeMedia = window.matchMedia('(prefers-color-scheme: dark)');
            darkModeMedia.addEventListener('change', handleSystemThemeChange);

            // Listen for theme changes from other tabs/windows
            window.addEventListener('storage', function(event) {
                if (event.key === STORAGE_KEY && event.newValue) {
                    const newTheme = event.newValue;
                    setTheme(newTheme, false);
                }
            });

            console.log('✅ Theme initialized. Current theme:', currentTheme);
        },

        /**
         * Get the current theme
         * @returns {string} 'dark' or 'light'
         */
        getCurrent: function() {
            return currentTheme;
        },

        /**
         * Set the theme
         * @param {string} theme - 'dark' or 'light'
         */
        set: function(theme) {
            if (theme !== THEME_DARK && theme !== THEME_LIGHT) return;
            setTheme(theme);
        },

        /**
         * Toggle between dark and light modes
         */
        toggle: function() {
            toggleTheme();
        },

        /**
         * Check if dark mode is currently active
         * @returns {boolean} True if dark mode
         */
        isDark: function() {
            return currentTheme === THEME_DARK;
        },

        /**
         * Check if light mode is currently active
         * @returns {boolean} True if light mode
         */
        isLight: function() {
            return currentTheme === THEME_LIGHT;
        },

        /**
         * Destroy the theme module (cleanup)
         */
        destroy: function() {
            if (themeToggle) {
                themeToggle.removeEventListener('click', toggleTheme);
                themeToggle.removeEventListener('keydown', handleKeydown);
            }

            const darkModeMedia = window.matchMedia('(prefers-color-scheme: dark)');
            darkModeMedia.removeEventListener('change', handleSystemThemeChange);

            window.removeEventListener('storage', handleSystemThemeChange);

            console.log('🔄 Theme module destroyed.');
        }
    };

    // ============================================================
    // EXPOSE TO GLOBAL
    // ============================================================
    if (typeof global.HP === 'undefined') {
        global.HP = {};
    }
    global.HP.Theme = Theme;

})(window);