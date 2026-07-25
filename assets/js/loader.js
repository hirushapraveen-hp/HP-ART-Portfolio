/**
 * ============================================================
 * HP_ART — Loader
 * Author: Hirusha Praveen
 * Description: Loading screen management — progress bar,
 * status messages, and fade-out transition.
 * Dependencies: utils.js
 * ============================================================
 */

(function(global) {
    'use strict';

    // ============================================================
    // DOM REFS
    // ============================================================
    const loader = document.getElementById('loader');
    const progressFill = document.getElementById('progressFill');
    const progressText = document.getElementById('progressText');
    const statusMessage = document.getElementById('statusMessage');

    // ============================================================
    // STATE
    // ============================================================
    let progress = 0;
    let isComplete = false;
    let animationId = null;
    let isHidden = false;
    let statusInterval = null;

    // ============================================================
    // CONSTANTS
    // ============================================================
    const MIN_DISPLAY_TIME = 1500; // Minimum ms to show loader
    const MAX_DISPLAY_TIME = 4000; // Maximum ms to show loader
    const STATUS_MESSAGES = [
        '✦ Preparing the experience...',
        '✦ Loading design assets...',
        '✦ Crafting pixels...',
        '✦ Almost ready...',
        '✦ Welcome to HP_ART!'
    ];

    // ============================================================
    // PRIVATE FUNCTIONS
    // ============================================================

    /**
     * Update the progress bar and text
     * @param {number} value - Progress value (0-100)
     */
    function updateProgress(value) {
        progress = Math.min(Math.max(value, 0), 100);
        const rounded = Math.round(progress);

        if (progressFill) {
            progressFill.style.width = progress + '%';
        }

        if (progressText) {
            progressText.textContent = rounded + '%';
        }

        // Update status message based on progress milestones
        if (statusMessage) {
            const messageIndex = Math.min(
                Math.floor((rounded / 100) * (STATUS_MESSAGES.length - 1)),
                STATUS_MESSAGES.length - 1
            );
            if (statusMessage.dataset.lastIndex !== String(messageIndex)) {
                statusMessage.dataset.lastIndex = String(messageIndex);
                statusMessage.innerHTML = STATUS_MESSAGES[messageIndex];
            }
        }

        // Announce progress to screen readers at thresholds
        if (rounded % 25 === 0 && rounded > 0 && rounded < 100) {
            const announcement = document.createElement('div');
            announcement.setAttribute('role', 'status');
            announcement.setAttribute('aria-live', 'polite');
            announcement.style.position = 'absolute';
            announcement.style.width = '1px';
            announcement.style.height = '1px';
            announcement.style.padding = '0';
            announcement.style.margin = '-1px';
            announcement.style.overflow = 'hidden';
            announcement.style.clip = 'rect(0,0,0,0)';
            announcement.style.border = '0';
            announcement.textContent = 'Loading ' + rounded + '% complete';
            document.body.appendChild(announcement);
            setTimeout(function() {
                document.body.removeChild(announcement);
            }, 3000);
        }
    }

    /**
     * Simulate progress with easing
     */
    function simulateProgress() {
        const startTime = performance.now();

        function step(currentTime) {
            const elapsed = currentTime - startTime;
            const progressRatio = Math.min(elapsed / MAX_DISPLAY_TIME, 1);

            // Ease-out cubic: starts fast, slows down near the end
            const eased = 1 - Math.pow(1 - progressRatio, 3);
            const currentProgress = eased * 100;

            updateProgress(currentProgress);

            if (currentProgress < 100) {
                animationId = requestAnimationFrame(step);
            } else {
                // Progress reached 100%
                finishLoading();
            }
        }

        animationId = requestAnimationFrame(step);
    }

    /**
     * Rotate status messages (for visual interest)
     */
    function rotateStatusMessages() {
        if (!statusMessage) return;
        let index = 0;

        statusInterval = setInterval(function() {
            // Only rotate if not at the final message
            const currentText = statusMessage.textContent;
            const finalMessage = STATUS_MESSAGES[STATUS_MESSAGES.length - 1];
            if (currentText === finalMessage) {
                clearInterval(statusInterval);
                return;
            }

            index = (index + 1) % (STATUS_MESSAGES.length - 1);
            statusMessage.innerHTML = STATUS_MESSAGES[index];
        }, 800);
    }

    /**
     * Finish loading — hide the loader
     */
    function finishLoading() {
        if (isComplete) return;
        isComplete = true;

        // Ensure we're at 100%
        updateProgress(100);

        // Stop status rotation
        if (statusInterval) {
            clearInterval(statusInterval);
            statusInterval = null;
        }

        // Wait for minimum display time before hiding
        const elapsed = performance.now() - (window._loaderStartTime || performance.now());
        const remaining = Math.max(0, MIN_DISPLAY_TIME - elapsed);

        setTimeout(function() {
            hideLoader();
        }, remaining);
    }

    /**
     * Hide the loader with fade-out
     */
    function hideLoader() {
        if (isHidden) return;
        isHidden = true;

        if (loader) {
            loader.classList.add('loader--hidden');

            // Announce completion
            const announcement = document.createElement('div');
            announcement.setAttribute('role', 'status');
            announcement.setAttribute('aria-live', 'polite');
            announcement.style.position = 'absolute';
            announcement.style.width = '1px';
            announcement.style.height = '1px';
            announcement.style.padding = '0';
            announcement.style.margin = '-1px';
            announcement.style.overflow = 'hidden';
            announcement.style.clip = 'rect(0,0,0,0)';
            announcement.style.border = '0';
            announcement.textContent = 'Page loaded successfully';
            document.body.appendChild(announcement);
            setTimeout(function() {
                document.body.removeChild(announcement);
            }, 3000);
        }

        if (animationId) {
            cancelAnimationFrame(animationId);
            animationId = null;
        }

        // Dispatch event for other scripts
        document.dispatchEvent(new CustomEvent('loader:complete'));

        console.log('✅ Loading screen complete.');
    }

    // ============================================================
    // PUBLIC API
    // ============================================================

    const Loader = {

        /**
         * Initialize the loader
         */
        init: function() {
            // Store start time
            window._loaderStartTime = performance.now();

            // Check for reduced motion
            const prefersReducedMotion = HP.Utils.prefersReducedMotion();

            if (prefersReducedMotion) {
                // Jump to 100% quickly
                updateProgress(100);
                setTimeout(function() {
                    finishLoading();
                }, 300);
                return;
            }

            // Start progress simulation
            updateProgress(5);
            simulateProgress();

            // Start rotating status messages
            rotateStatusMessages();

            console.log('✅ Loader initialized.');
        },

        /**
         * Update progress manually (for external use)
         * @param {number} value - Progress value (0-100)
         */
        update: function(value) {
            updateProgress(value);
        },

        /**
         * Finish loading immediately
         */
        finish: function() {
            finishLoading();
        },

        /**
         * Hide the loader immediately
         */
        hide: function() {
            hideLoader();
        },

        /**
         * Get current progress
         * @returns {number} Current progress (0-100)
         */
        getProgress: function() {
            return progress;
        },

        /**
         * Check if loader is complete
         * @returns {boolean} True if complete
         */
        isComplete: function() {
            return isComplete;
        },

        /**
         * Set a custom status message
         * @param {string} message - The status message to display
         */
        setStatus: function(message) {
            if (statusMessage) {
                statusMessage.innerHTML = message;
            }
        },

        /**
         * Destroy the loader (cleanup)
         */
        destroy: function() {
            if (statusInterval) {
                clearInterval(statusInterval);
                statusInterval = null;
            }
            if (animationId) {
                cancelAnimationFrame(animationId);
                animationId = null;
            }
            isComplete = true;
            isHidden = true;
            if (loader) {
                loader.classList.add('loader--hidden');
            }
        }
    };

    // ============================================================
    // EXPOSE TO GLOBAL
    // ============================================================
    if (typeof global.HP === 'undefined') {
        global.HP = {};
    }
    global.HP.Loader = Loader;

})(window);