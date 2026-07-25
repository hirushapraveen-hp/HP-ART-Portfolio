/**
 * ============================================================
 * HP_ART — Utils
 * Author: Hirusha Praveen
 * Description: Reusable helper functions used across all modules.
 * Dependencies: None
 * ============================================================
 */

(function(global) {
    'use strict';

    // ============================================================
    // UTILITY OBJECT
    // ============================================================
    const Utils = {};

    // ============================================================
    // PERFORMANCE HELPERS
    // ============================================================

    /**
     * Debounce — limits how often a function can be called
     * @param {Function} func - The function to debounce
     * @param {number} wait - Milliseconds to wait
     * @param {boolean} immediate - Call immediately on first trigger
     * @returns {Function} Debounced function
     */
    Utils.debounce = function(func, wait, immediate) {
        let timeout;
        return function() {
            const context = this;
            const args = arguments;
            const later = function() {
                timeout = null;
                if (!immediate) func.apply(context, args);
            };
            const callNow = immediate && !timeout;
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
            if (callNow) func.apply(context, args);
        };
    };

    /**
     * Throttle — ensures a function is called at most once per interval
     * @param {Function} func - The function to throttle
     * @param {number} limit - Milliseconds between calls
     * @returns {Function} Throttled function
     */
    Utils.throttle = function(func, limit) {
        let inThrottle;
        return function() {
            const context = this;
            const args = arguments;
            if (!inThrottle) {
                func.apply(context, args);
                inThrottle = true;
                setTimeout(function() {
                    inThrottle = false;
                }, limit);
            }
        };
    };

    /**
     * requestAnimationFrame throttle — for smooth 60fps operations
     * @param {Function} func - The function to throttle
     * @returns {Function} RAF-throttled function
     */
    Utils.rafThrottle = function(func) {
        let ticking = false;
        return function() {
            const context = this;
            const args = arguments;
            if (!ticking) {
                ticking = true;
                requestAnimationFrame(function() {
                    func.apply(context, args);
                    ticking = false;
                });
            }
        };
    };

    // ============================================================
    // DOM HELPERS
    // ============================================================

    /**
     * Check if an element is in the viewport
     * @param {Element} el - The DOM element to check
     * @param {number} offset - Optional offset (pixels)
     * @returns {boolean} True if element is in viewport
     */
    Utils.isInViewport = function(el, offset) {
        offset = offset || 0;
        const rect = el.getBoundingClientRect();
        const windowHeight = window.innerHeight || document.documentElement.clientHeight;
        const windowWidth = window.innerWidth || document.documentElement.clientWidth;

        return (
            rect.bottom >= -offset &&
            rect.top <= windowHeight + offset &&
            rect.right >= -offset &&
            rect.left <= windowWidth + offset
        );
    };

    /**
     * Check if an element is fully in the viewport
     * @param {Element} el - The DOM element to check
     * @returns {boolean} True if element is fully visible
     */
    Utils.isFullyInViewport = function(el) {
        const rect = el.getBoundingClientRect();
        const windowHeight = window.innerHeight || document.documentElement.clientHeight;
        const windowWidth = window.innerWidth || document.documentElement.clientWidth;

        return (
            rect.top >= 0 &&
            rect.bottom <= windowHeight &&
            rect.left >= 0 &&
            rect.right <= windowWidth
        );
    };

    /**
     * Get the current scroll position
     * @returns {number} Current scroll Y position
     */
    Utils.getScrollY = function() {
        return window.pageYOffset || document.documentElement.scrollTop || 0;
    };

    /**
     * Get the document height
     * @returns {number} Total document scroll height
     */
    Utils.getDocHeight = function() {
        return document.documentElement.scrollHeight;
    };

    /**
     * Get the window height
     * @returns {number} Current viewport height
     */
    Utils.getWindowHeight = function() {
        return window.innerHeight || document.documentElement.clientHeight;
    };

    /**
     * Smooth scroll to an element or position
     * @param {string|number} target - CSS selector, element, or pixel position
     * @param {number} offset - Offset from top (pixels)
     * @param {string} behavior - 'smooth' or 'auto'
     */
    Utils.scrollTo = function(target, offset, behavior) {
        offset = offset || 0;
        behavior = behavior || 'smooth';

        let targetPosition;

        if (typeof target === 'number') {
            targetPosition = target;
        } else if (typeof target === 'string') {
            const el = document.querySelector(target);
            if (el) {
                targetPosition = el.getBoundingClientRect().top + window.pageYOffset - offset;
            } else {
                return;
            }
        } else if (target && target.getBoundingClientRect) {
            targetPosition = target.getBoundingClientRect().top + window.pageYOffset - offset;
        } else {
            return;
        }

        window.scrollTo({
            top: targetPosition,
            behavior: behavior
        });
    };

    // ============================================================
    // STRING HELPERS
    // ============================================================

    /**
     * Generate a unique ID
     * @param {string} prefix - Optional prefix for the ID
     * @returns {string} Unique ID string
     */
    Utils.generateId = function(prefix) {
        prefix = prefix || 'id';
        return prefix + '-' + Date.now() + '-' + Math.random().toString(36).substr(2, 6);
    };

    /**
     * Format a number with commas
     * @param {number} num - The number to format
     * @returns {string} Formatted number string
     */
    Utils.formatNumber = function(num) {
        return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    };

    /**
     * Format a number with a + suffix
     * @param {number} num - The number to format
     * @returns {string} Formatted number string with +
     */
    Utils.formatNumberWithPlus = function(num) {
        return num + (num > 1 ? '+' : '');
    };

    /**
     * Truncate text to a maximum length
     * @param {string} text - The text to truncate
     * @param {number} maxLength - Maximum length
     * @param {string} suffix - Suffix to append (default '...')
     * @returns {string} Truncated text
     */
    Utils.truncateText = function(text, maxLength, suffix) {
        suffix = suffix || '...';
        if (text.length <= maxLength) return text;
        return text.substring(0, maxLength) + suffix;
    };

    // ============================================================
    // NUMBER HELPERS
    // ============================================================

    /**
     * Clamp a number between min and max
     * @param {number} value - The value to clamp
     * @param {number} min - Minimum value
     * @param {number} max - Maximum value
     * @returns {number} Clamped value
     */
    Utils.clamp = function(value, min, max) {
        return Math.min(Math.max(value, min), max);
    };

    /**
     * Map a value from one range to another
     * @param {number} value - The value to map
     * @param {number} inMin - Input range minimum
     * @param {number} inMax - Input range maximum
     * @param {number} outMin - Output range minimum
     * @param {number} outMax - Output range maximum
     * @returns {number} Mapped value
     */
    Utils.mapRange = function(value, inMin, inMax, outMin, outMax) {
        return ((value - inMin) / (inMax - inMin)) * (outMax - outMin) + outMin;
    };

    /**
     * Linear interpolation
     * @param {number} a - Start value
     * @param {number} b - End value
     * @param {number} t - Progress (0-1)
     * @returns {number} Interpolated value
     */
    Utils.lerp = function(a, b, t) {
        return a + (b - a) * t;
    };

    // ============================================================
    // EASING FUNCTIONS
    // ============================================================

    /**
     * Ease-in-out cubic
     * @param {number} t - Progress (0-1)
     * @returns {number} Eased value
     */
    Utils.easeInOutCubic = function(t) {
        return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    };

    /**
     * Ease-out cubic
     * @param {number} t - Progress (0-1)
     * @returns {number} Eased value
     */
    Utils.easeOutCubic = function(t) {
        return 1 - Math.pow(1 - t, 3);
    };

    /**
     * Ease-in cubic
     * @param {number} t - Progress (0-1)
     * @returns {number} Eased value
     */
    Utils.easeInCubic = function(t) {
        return t * t * t;
    };

    /**
     * Ease-out back (spring-like)
     * @param {number} t - Progress (0-1)
     * @returns {number} Eased value
     */
    Utils.easeOutBack = function(t) {
        const c1 = 1.70158;
        const c3 = c1 + 1;
        return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
    };

    // ============================================================
    // EVENT HELPERS
    // ============================================================

    /**
     * Add event listener with automatic cleanup
     * @param {Element} element - DOM element
     * @param {string} event - Event name
     * @param {Function} handler - Event handler
     * @param {Object} options - Event listener options
     * @returns {Function} Cleanup function
     */
    Utils.addEventListener = function(element, event, handler, options) {
        element.addEventListener(event, handler, options);
        return function() {
            element.removeEventListener(event, handler, options);
        };
    };

    /**
     * Detect if the device is touch-enabled
     * @returns {boolean} True if touch is supported
     */
    Utils.isTouchDevice = function() {
        return ('ontouchstart' in window) ||
            (navigator.maxTouchPoints > 0) ||
            (window.matchMedia && window.matchMedia('(pointer: coarse)').matches);
    };

    /**
     * Detect if the user prefers reduced motion
     * @returns {boolean} True if reduced motion is preferred
     */
    Utils.prefersReducedMotion = function() {
        return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    };

    // ============================================================
    // COLOR HELPERS
    // ============================================================

    /**
     * Convert hex to RGB
     * @param {string} hex - Hex color string (with or without #)
     * @returns {Object} RGB values {r, g, b}
     */
    Utils.hexToRgb = function(hex) {
        const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
        return result ? {
            r: parseInt(result[1], 16),
            g: parseInt(result[2], 16),
            b: parseInt(result[3], 16)
        } : null;
    };

    /**
     * Convert RGB to hex
     * @param {number} r - Red (0-255)
     * @param {number} g - Green (0-255)
     * @param {number} b - Blue (0-255)
     * @returns {string} Hex color string
     */
    Utils.rgbToHex = function(r, g, b) {
        return '#' + [r, g, b].map(function(c) {
            return Math.round(c).toString(16).padStart(2, '0');
        }).join('');
    };

    // ============================================================
    // STORAGE HELPERS
    // ============================================================

    /**
     * Set an item in localStorage with error handling
     * @param {string} key - Storage key
     * @param {*} value - Value to store (will be JSON stringified)
     * @returns {boolean} True if successful
     */
    Utils.setStorage = function(key, value) {
        try {
            localStorage.setItem(key, JSON.stringify(value));
            return true;
        } catch (e) {
            console.warn('Storage error:', e);
            return false;
        }
    };

    /**
     * Get an item from localStorage with error handling
     * @param {string} key - Storage key
     * @param {*} defaultValue - Default value if not found
     * @returns {*} Stored value or default
     */
    Utils.getStorage = function(key, defaultValue) {
        try {
            const item = localStorage.getItem(key);
            return item ? JSON.parse(item) : defaultValue;
        } catch (e) {
            console.warn('Storage error:', e);
            return defaultValue;
        }
    };

    /**
     * Remove an item from localStorage
     * @param {string} key - Storage key
     * @returns {boolean} True if successful
     */
    Utils.removeStorage = function(key) {
        try {
            localStorage.removeItem(key);
            return true;
        } catch (e) {
            console.warn('Storage error:', e);
            return false;
        }
    };

    // ============================================================
    // EXPOSE TO GLOBAL
    // ============================================================
    if (typeof global.HP === 'undefined') {
        global.HP = {};
    }
    global.HP.Utils = Utils;

})(window);