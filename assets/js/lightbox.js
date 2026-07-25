/**
 * ============================================================
 * HP_ART — Lightbox (Gallery)
 * Author: Hirusha Praveen
 * Description: Gallery lightbox with open/close, navigation,
 * keyboard support, focus management, and touch support.
 * Dependencies: utils.js
 * ============================================================
 */

(function(global) {
    'use strict';

    // ============================================================
    // DOM REFS
    // ============================================================
    const lightbox = document.getElementById('lightbox');
    const lightboxImage = document.getElementById('lightboxImage');
    const lightboxClose = document.getElementById('lightboxClose');
    const lightboxPrev = document.getElementById('lightboxPrev');
    const lightboxNext = document.getElementById('lightboxNext');
    const lightboxCaption = document.getElementById('lightboxCaption');

    // ============================================================
    // STATE
    // ============================================================
    let images = [];
    let currentIndex = 0;
    let isOpen = false;
    let previousFocus = null;
    let isReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // ============================================================
    // PRIVATE FUNCTIONS
    // ============================================================

    /**
     * Open the lightbox with a specific image
     * @param {string} src - Image source URL
     * @param {string} alt - Image alt text
     * @param {number} index - Index in the gallery
     * @param {Array} imageArray - Array of image objects
     */
    function open(src, alt, index, imageArray) {
        if (!lightbox) return;

        // Store the image array
        if (imageArray && imageArray.length > 0) {
            images = imageArray;
        } else {
            // If no array provided, treat as single image
            images = [{ src: src, alt: alt || 'Image' }];
        }

        // Set the current index
        currentIndex = typeof index === 'number' ? Math.min(Math.max(index, 0), images.length - 1) : 0;

        // Update the image
        updateImage();

        // Store current focus
        previousFocus = document.activeElement;

        // Open the lightbox
        lightbox.classList.add('lightbox--open');
        document.body.style.overflow = 'hidden';
        isOpen = true;

        // Announce to screen readers
        lightbox.setAttribute('aria-hidden', 'false');
        lightbox.setAttribute('role', 'dialog');
        lightbox.setAttribute('aria-modal', 'true');
        lightbox.setAttribute('aria-labelledby', 'lightboxLabel');

        // Focus the close button
        setTimeout(function() {
            if (lightboxClose) {
                lightboxClose.focus();
            }
        }, 50);

        // Update navigation buttons
        updateNavButtons();

        // Add keyboard listeners
        document.addEventListener('keydown', handleKeydown);

        // Dispatch event
        document.dispatchEvent(new CustomEvent('lightbox:open'));
    }

    /**
     * Close the lightbox
     */
    function close() {
        if (!lightbox || !isOpen) return;

        lightbox.classList.remove('lightbox--open');
        document.body.style.overflow = '';
        isOpen = false;

        lightbox.setAttribute('aria-hidden', 'true');
        lightbox.removeAttribute('role');
        lightbox.removeAttribute('aria-modal');
        lightbox.removeAttribute('aria-labelledby');

        // Return focus to previous element
        if (previousFocus) {
            setTimeout(function() {
                previousFocus.focus();
                previousFocus = null;
            }, 50);
        }

        // Remove keyboard listeners
        document.removeEventListener('keydown', handleKeydown);

        // Dispatch event
        document.dispatchEvent(new CustomEvent('lightbox:close'));
    }

    /**
     * Update the displayed image
     */
    function updateImage() {
        if (!lightboxImage || !images || images.length === 0) return;

        const image = images[currentIndex];
        if (!image) return;

        // Update image
        lightboxImage.src = image.src;
        lightboxImage.alt = image.alt || 'Gallery image';
        lightboxImage.setAttribute('aria-label', image.alt || 'Gallery image');

        // Update caption
        if (lightboxCaption) {
            lightboxCaption.textContent = image.alt || '';
            lightboxCaption.setAttribute('aria-label', image.alt || '');
        }

        // Update current image indicator
        const total = images.length;
        const indicator = document.getElementById('lightboxIndicator');
        if (indicator) {
            indicator.textContent = (currentIndex + 1) + ' / ' + total;
        }

        // Update navigation buttons
        updateNavButtons();
    }

    /**
     * Update navigation button states
     */
    function updateNavButtons() {
        if (!images || images.length <= 1) {
            if (lightboxPrev) lightboxPrev.style.display = 'none';
            if (lightboxNext) lightboxNext.style.display = 'none';
            return;
        }

        if (lightboxPrev) {
            lightboxPrev.style.display = currentIndex > 0 ? 'flex' : 'none';
        }
        if (lightboxNext) {
            lightboxNext.style.display = currentIndex < images.length - 1 ? 'flex' : 'none';
        }
    }

    /**
     * Go to the previous image
     */
    function prev() {
        if (images.length <= 1) return;
        const newIndex = (currentIndex - 1 + images.length) % images.length;
        if (newIndex !== currentIndex) {
            currentIndex = newIndex;
            updateImage();
        }
    }

    /**
     * Go to the next image
     */
    function next() {
        if (images.length <= 1) return;
        const newIndex = (currentIndex + 1) % images.length;
        if (newIndex !== currentIndex) {
            currentIndex = newIndex;
            updateImage();
        }
    }

    /**
     * Handle keyboard events
     * @param {KeyboardEvent} event - Keyboard event
     */
    function handleKeydown(event) {
        if (!isOpen) return;

        switch (event.key) {
            case 'Escape':
                event.preventDefault();
                close();
                break;
            case 'ArrowLeft':
                event.preventDefault();
                prev();
                break;
            case 'ArrowRight':
                event.preventDefault();
                next();
                break;
            case 'Home':
                if (images.length > 1) {
                    event.preventDefault();
                    currentIndex = 0;
                    updateImage();
                }
                break;
            case 'End':
                if (images.length > 1) {
                    event.preventDefault();
                    currentIndex = images.length - 1;
                    updateImage();
                }
                break;
        }
    }

    /**
     * Handle touch events for swipe
     */
    let touchStartX = 0;
    let touchStartY = 0;
    let touchEndX = 0;

    function handleTouchStart(event) {
        if (!isOpen) return;
        touchStartX = event.changedTouches[0].screenX;
        touchStartY = event.changedTouches[0].screenY;
    }

    function handleTouchEnd(event) {
        if (!isOpen) return;
        touchEndX = event.changedTouches[0].screenX;
        const diffX = touchStartX - touchEndX;
        const diffY = Math.abs(touchStartY - event.changedTouches[0].screenY);

        // Only handle horizontal swipes (ignore diagonal)
        if (Math.abs(diffX) > 50 && diffX > Math.abs(diffY) * 0.5) {
            if (diffX > 0) {
                next();
            } else {
                prev();
            }
        }
    }

    /**
     * Initialize gallery items and attach click handlers
     */
    function initGalleryItems() {
        const galleryItems = document.querySelectorAll('[data-lightbox]');

        galleryItems.forEach(function(item) {
            const src = item.getAttribute('data-lightbox-src') || item.getAttribute('src') || '';
            const alt = item.getAttribute('data-lightbox-alt') || item.getAttribute('alt') || 'Image';
            const group = item.getAttribute('data-lightbox-group') || '';

            // Find all items in the same group
            let groupImages = [];
            if (group) {
                const groupItems = document.querySelectorAll('[data-lightbox-group="' + group + '"]');
                groupImages = Array.from(groupItems).map(function(el) {
                    return {
                        src: el.getAttribute('data-lightbox-src') || el.getAttribute('src') || '',
                        alt: el.getAttribute('data-lightbox-alt') || el.getAttribute('alt') || 'Image'
                    };
                });
            }

            // Determine the index within the group
            let index = 0;
            if (group && groupImages.length > 0) {
                // Find the index of this item in the group
                const thisSrc = src;
                index = groupImages.findIndex(function(img) {
                    return img.src === thisSrc;
                });
                if (index === -1) index = 0;
            }

            // Click handler
            item.addEventListener('click', function(e) {
                e.preventDefault();
                if (groupImages.length > 0) {
                    open(src, alt, index, groupImages);
                } else {
                    open(src, alt, 0, [{ src: src, alt: alt }]);
                }
            });

            // Keyboard support
            item.addEventListener('keydown', function(e) {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    this.click();
                }
            });

            // Make it focusable
            if (item.tagName !== 'A' && item.tagName !== 'BUTTON') {
                item.setAttribute('tabindex', '0');
                item.setAttribute('role', 'button');
            }
        });
    }

    /**
     * Handle reduced motion preference change
     */
    function handleReducedMotionChange(event) {
        isReducedMotion = event.matches;
        // No specific changes needed for lightbox, but keep state updated
    }

    // ============================================================
    // PUBLIC API
    // ============================================================

    const Lightbox = {

        /**
         * Initialize the lightbox
         */
        init: function() {
            // Check if lightbox elements exist
            if (!lightbox) {
                console.warn('⚠️ Lightbox: No lightbox element found.');
                return;
            }

            // Set initial ARIA state
            lightbox.setAttribute('aria-hidden', 'true');

            // Close button
            if (lightboxClose) {
                lightboxClose.addEventListener('click', close);
                lightboxClose.addEventListener('keydown', function(e) {
                    if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        close();
                    }
                });
            }

            // Navigation buttons
            if (lightboxPrev) {
                lightboxPrev.addEventListener('click', prev);
            }
            if (lightboxNext) {
                lightboxNext.addEventListener('click', next);
            }

            // Click outside to close (on the backdrop)
            lightbox.addEventListener('click', function(e) {
                if (e.target === lightbox) {
                    close();
                }
            });

            // Touch support
            lightbox.addEventListener('touchstart', handleTouchStart, { passive: true });
            lightbox.addEventListener('touchend', handleTouchEnd, { passive: true });

            // Reduced motion preference
            const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
            motionQuery.addEventListener('change', handleReducedMotionChange);

            // Initialize gallery items
            initGalleryItems();

            console.log('✅ Lightbox initialized.');
        },

        /**
         * Open the lightbox with a specific image
         * @param {string} src - Image source URL
         * @param {string} alt - Image alt text
         * @param {number} index - Index in the gallery
         * @param {Array} imageArray - Array of image objects
         */
        open: function(src, alt, index, imageArray) {
            open(src, alt, index, imageArray);
        },

        /**
         * Close the lightbox
         */
        close: function() {
            close();
        },

        /**
         * Go to the previous image
         */
        prev: function() {
            prev();
        },

        /**
         * Go to the next image
         */
        next: function() {
            next();
        },

        /**
         * Get the current image index
         * @returns {number} Current index
         */
        getCurrentIndex: function() {
            return currentIndex;
        },

        /**
         * Get the total number of images
         * @returns {number} Total images
         */
        getTotalImages: function() {
            return images.length;
        },

        /**
         * Check if the lightbox is open
         * @returns {boolean} True if open
         */
        isOpen: function() {
            return isOpen;
        },

        /**
         * Destroy the lightbox (cleanup)
         */
        destroy: function() {
            if (lightboxClose) {
                lightboxClose.removeEventListener('click', close);
            }
            if (lightboxPrev) {
                lightboxPrev.removeEventListener('click', prev);
            }
            if (lightboxNext) {
                lightboxNext.removeEventListener('click', next);
            }
            lightbox.removeEventListener('click', close);
            lightbox.removeEventListener('touchstart', handleTouchStart);
            lightbox.removeEventListener('touchend', handleTouchEnd);
            document.removeEventListener('keydown', handleKeydown);

            const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
            motionQuery.removeEventListener('change', handleReducedMotionChange);

            // Remove gallery item listeners
            const galleryItems = document.querySelectorAll('[data-lightbox]');
            galleryItems.forEach(function(item) {
                item.removeEventListener('click', open);
            });

            console.log('🔄 Lightbox destroyed.');
        }
    };

    // ============================================================
    // EXPOSE TO GLOBAL
    // ============================================================
    if (typeof global.HP === 'undefined') {
        global.HP = {};
    }
    global.HP.Lightbox = Lightbox;

})(window);