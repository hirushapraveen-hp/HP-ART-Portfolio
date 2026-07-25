/**
 * ============================================================
 * HP_ART — Carousel (Testimonials Slider)
 * Author: Hirusha Praveen
 * Description: Testimonials slider with auto-play, dot navigation,
 * touch support, pause on hover, and keyboard accessibility.
 * Dependencies: utils.js
 * ============================================================
 */

(function(global) {
    'use strict';

    // ============================================================
    // DOM REFS
    // ============================================================
    const track = document.getElementById('testimonialTrack');
    const dots = document.querySelectorAll('.testimonials__dot');
    const slides = track ? track.querySelectorAll('.testimonials__slide') : [];
    const container = track ? track.closest('.testimonials__slider') : null;

    // ============================================================
    // STATE
    // ============================================================
    let currentIndex = 0;
    let totalSlides = slides.length;
    let autoPlayInterval = null;
    let isTransitioning = false;
    let isPaused = false;
    let touchStartX = 0;
    let touchEndX = 0;

    // ============================================================
    // CONSTANTS
    // ============================================================
    const AUTO_PLAY_DELAY = 6000; // 6 seconds
    const TRANSITION_DURATION = 600; // ms
    const SWIPE_THRESHOLD = 50; // pixels

    // ============================================================
    // PRIVATE FUNCTIONS
    // ============================================================

    /**
     * Go to a specific slide
     * @param {number} index - The slide index to navigate to
     */
    function goToSlide(index) {
        if (isTransitioning) return;
        if (index < 0) index = totalSlides - 1;
        if (index >= totalSlides) index = 0;
        if (index === currentIndex) return;

        isTransitioning = true;
        currentIndex = index;

        // Move the track
        track.style.transform = 'translateX(-' + (currentIndex * 100) + '%)';

        // Update dots
        dots.forEach(function(dot, i) {
            const isActive = i === currentIndex;
            dot.classList.toggle('testimonials__dot--active', isActive);
            dot.setAttribute('aria-current', isActive ? 'true' : 'false');
            dot.setAttribute('tabindex', isActive ? '0' : '-1');
            dot.setAttribute('aria-selected', isActive ? 'true' : 'false');
        });

        // Reset transition lock after animation
        setTimeout(function() {
            isTransitioning = false;
        }, TRANSITION_DURATION + 50);
    }

    /**
     * Go to the next slide
     */
    function nextSlide() {
        if (isTransitioning) return;
        goToSlide(currentIndex + 1);
    }

    /**
     * Go to the previous slide
     */
    function prevSlide() {
        if (isTransitioning) return;
        goToSlide(currentIndex - 1);
    }

    /**
     * Start auto-play
     */
    function startAutoPlay() {
        if (autoPlayInterval) {
            clearInterval(autoPlayInterval);
            autoPlayInterval = null;
        }

        if (totalSlides <= 1) return;
        if (isReducedMotion()) return;

        autoPlayInterval = setInterval(function() {
            if (!isPaused && !isTransitioning) {
                nextSlide();
            }
        }, AUTO_PLAY_DELAY);
    }

    /**
     * Stop auto-play
     */
    function stopAutoPlay() {
        if (autoPlayInterval) {
            clearInterval(autoPlayInterval);
            autoPlayInterval = null;
        }
    }

    /**
     * Pause auto-play
     */
    function pauseAutoPlay() {
        isPaused = true;
    }

    /**
     * Resume auto-play
     */
    function resumeAutoPlay() {
        isPaused = false;
    }

    /**
     * Check if user prefers reduced motion
     * @returns {boolean} True if reduced motion is preferred
     */
    function isReducedMotion() {
        return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }

    /**
     * Handle touch start event
     * @param {TouchEvent} event - Touch start event
     */
    function handleTouchStart(event) {
        touchStartX = event.changedTouches[0].screenX;
    }

    /**
     * Handle touch end event
     * @param {TouchEvent} event - Touch end event
     */
    function handleTouchEnd(event) {
        touchEndX = event.changedTouches[0].screenX;
        const diff = touchStartX - touchEndX;

        if (Math.abs(diff) > SWIPE_THRESHOLD && !isTransitioning) {
            if (diff > 0) {
                nextSlide();
            } else {
                prevSlide();
            }
            // Restart auto-play timer on manual interaction
            stopAutoPlay();
            startAutoPlay();
        }
    }

    /**
     * Handle keyboard navigation
     * @param {KeyboardEvent} event - Keyboard event
     */
    function handleKeydown(event) {
        // Only if the slider is in viewport
        if (!container) return;
        const rect = container.getBoundingClientRect();
        const isVisible = rect.top < window.innerHeight && rect.bottom > 0;
        if (!isVisible) return;

        if (event.key === 'ArrowRight') {
            event.preventDefault();
            if (!isTransitioning) {
                nextSlide();
                stopAutoPlay();
                startAutoPlay();
            }
        } else if (event.key === 'ArrowLeft') {
            event.preventDefault();
            if (!isTransitioning) {
                prevSlide();
                stopAutoPlay();
                startAutoPlay();
            }
        } else if (event.key === 'Home') {
            event.preventDefault();
            goToSlide(0);
            stopAutoPlay();
            startAutoPlay();
        } else if (event.key === 'End') {
            event.preventDefault();
            goToSlide(totalSlides - 1);
            stopAutoPlay();
            startAutoPlay();
        }
    }

    /**
     * Handle reduced motion preference change
     */
    function handleReducedMotionChange() {
        if (isReducedMotion()) {
            stopAutoPlay();
            // Show first slide only
            if (track) {
                track.style.transform = 'translateX(0)';
            }
            // Show only first slide
            slides.forEach(function(slide, index) {
                slide.style.display = index === 0 ? 'block' : 'none';
            });
        } else {
            // Reset display
            slides.forEach(function(slide) {
                slide.style.display = 'block';
            });
            // Reset position
            if (track) {
                track.style.transform = 'translateX(-' + (currentIndex * 100) + '%)';
            }
            startAutoPlay();
        }
    }

    // ============================================================
    // PUBLIC API
    // ============================================================

    const Carousel = {

        /**
         * Initialize the carousel
         */
        init: function() {
            if (!track || totalSlides === 0) {
                console.warn('⚠️ Carousel: No slides found.');
                return;
            }

            // Set initial position
            track.style.transform = 'translateX(0)';

            // Initialize dots
            dots.forEach(function(dot, index) {
                const isActive = index === 0;
                dot.classList.toggle('testimonials__dot--active', isActive);
                dot.setAttribute('aria-current', isActive ? 'true' : 'false');
                dot.setAttribute('tabindex', isActive ? '0' : '-1');
                dot.setAttribute('aria-selected', isActive ? 'true' : 'false');
                dot.setAttribute('data-index', index);
            });

            // Dot click handlers
            dots.forEach(function(dot, index) {
                dot.addEventListener('click', function() {
                    const idx = parseInt(this.getAttribute('data-index'), 10);
                    if (!isNaN(idx) && idx !== currentIndex && !isTransitioning) {
                        goToSlide(idx);
                        stopAutoPlay();
                        startAutoPlay();
                    }
                });

                dot.addEventListener('keydown', function(e) {
                    if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        this.click();
                    }
                });
            });

            // Pause on hover / focus
            if (container) {
                container.addEventListener('mouseenter', pauseAutoPlay);
                container.addEventListener('mouseleave', resumeAutoPlay);
                container.addEventListener('focusin', pauseAutoPlay);
                container.addEventListener('focusout', resumeAutoPlay);
            }

            // Touch support
            if (container) {
                container.addEventListener('touchstart', handleTouchStart, { passive: true });
                container.addEventListener('touchend', handleTouchEnd, { passive: true });
            }

            // Keyboard support
            document.addEventListener('keydown', handleKeydown);

            // Reduced motion preference
            const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
            motionQuery.addEventListener('change', handleReducedMotionChange);

            // Start auto-play
            if (isReducedMotion()) {
                // Show only first slide
                slides.forEach(function(slide, index) {
                    slide.style.display = index === 0 ? 'block' : 'none';
                });
            } else {
                // Ensure all slides are visible
                slides.forEach(function(slide) {
                    slide.style.display = 'block';
                });
                startAutoPlay();
            }

            console.log('✅ Carousel initialized. ' + totalSlides + ' slides.');
        },

        /**
         * Go to a specific slide
         * @param {number} index - Slide index
         */
        goTo: function(index) {
            goToSlide(index);
            stopAutoPlay();
            startAutoPlay();
        },

        /**
         * Go to the next slide
         */
        next: function() {
            nextSlide();
            stopAutoPlay();
            startAutoPlay();
        },

        /**
         * Go to the previous slide
         */
        prev: function() {
            prevSlide();
            stopAutoPlay();
            startAutoPlay();
        },

        /**
         * Pause auto-play
         */
        pause: function() {
            pauseAutoPlay();
        },

        /**
         * Resume auto-play
         */
        resume: function() {
            resumeAutoPlay();
        },

        /**
         * Get the current slide index
         * @returns {number} Current slide index
         */
        getCurrentIndex: function() {
            return currentIndex;
        },

        /**
         * Get the total number of slides
         * @returns {number} Total slides
         */
        getTotalSlides: function() {
            return totalSlides;
        },

        /**
         * Destroy the carousel (cleanup)
         */
        destroy: function() {
            stopAutoPlay();

            if (container) {
                container.removeEventListener('mouseenter', pauseAutoPlay);
                container.removeEventListener('mouseleave', resumeAutoPlay);
                container.removeEventListener('focusin', pauseAutoPlay);
                container.removeEventListener('focusout', resumeAutoPlay);
                container.removeEventListener('touchstart', handleTouchStart);
                container.removeEventListener('touchend', handleTouchEnd);
            }

            document.removeEventListener('keydown', handleKeydown);

            const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
            motionQuery.removeEventListener('change', handleReducedMotionChange);

            console.log('🔄 Carousel destroyed.');
        }
    };

    // ============================================================
    // EXPOSE TO GLOBAL
    // ============================================================
    if (typeof global.HP === 'undefined') {
        global.HP = {};
    }
    global.HP.Carousel = Carousel;

})(window);