/**
 * ============================================================
 * HP_ART — Scroll
 * Author: Hirusha Praveen
 * Description: Scroll reveal animations, back to top button,
 * and scroll progress tracking.
 * Dependencies: utils.js
 * ============================================================
 */

(function(global) {
    'use strict';

    // ============================================================
    // DOM REFS
    // ============================================================
    const backToTop = document.getElementById('backToTop');
    const progressRing = document.getElementById('progressRing');
    const revealElements = document.querySelectorAll('.reveal');

    // ============================================================
    // CONSTANTS
    // ============================================================
    const CIRCUMFERENCE = 2 * Math.PI * 24; // ~150.8
    const SCROLL_THRESHOLD = 400;
    const DEBOUNCE_DELAY = 8;

    // ============================================================
    // STATE
    // ============================================================
    let isVisible = false;
    let isReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let scrollTimeout = null;
    let rafId = null;
    let revealObserver = null;

    // ============================================================
    // PRIVATE FUNCTIONS
    // ============================================================

    /**
     * Update the back to top button progress ring
     */
    function updateProgress() {
        if (!progressRing) return;

        const scrollY = window.pageYOffset || document.documentElement.scrollTop;
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        const progress = docHeight > 0 ? Math.min(scrollY / docHeight, 1) : 0;

        // Update ring: stroke-dashoffset = circumference * (1 - progress)
        const offset = CIRCUMFERENCE * (1 - progress);
        progressRing.style.strokeDashoffset = offset;

        // Pulse animation when at 100%
        if (progress >= 1) {
            progressRing.classList.add('back-to-top__svg-progress--pulse');
        } else {
            progressRing.classList.remove('back-to-top__svg-progress--pulse');
        }

        // Update visibility
        const shouldBeVisible = scrollY > SCROLL_THRESHOLD;
        if (shouldBeVisible !== isVisible) {
            isVisible = shouldBeVisible;
            backToTop.classList.toggle('back-to-top--visible', isVisible);
            backToTop.setAttribute('aria-hidden', isVisible ? 'false' : 'true');
        }
    }

    /**
     * Handle scroll with requestAnimationFrame throttling
     */
    function handleScroll() {
        if (scrollTimeout) {
            cancelAnimationFrame(scrollTimeout);
        }

        scrollTimeout = requestAnimationFrame(function() {
            updateProgress();
            scrollTimeout = null;
        });
    }

    /**
     * Scroll to top smoothly
     */
    function scrollToTop() {
        if (isReducedMotion) {
            window.scrollTo(0, 0);
            return;
        }

        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });

        // Fallback for browsers that don't support smooth scroll
        if (!('scrollBehavior' in document.documentElement.style)) {
            const start = window.pageYOffset || document.documentElement.scrollTop;
            const duration = 600;
            const startTime = performance.now();

            function animateScroll(currentTime) {
                const elapsed = currentTime - startTime;
                const progress = Math.min(elapsed / duration, 1);
                const eased = HP.Utils.easeInOutCubic(progress);
                const scrollPosition = start * (1 - eased);
                window.scrollTo(0, scrollPosition);

                if (progress < 1) {
                    requestAnimationFrame(animateScroll);
                }
            }

            requestAnimationFrame(animateScroll);
        }
    }

    /**
     * Initialize scroll reveal animations with IntersectionObserver
     */
    function initScrollReveals() {
        if (revealElements.length === 0) return;

        if (isReducedMotion) {
            // Show all immediately for reduced motion
            revealElements.forEach(function(el) {
                el.classList.add('reveal--visible');
            });
            return;
        }

        if (!('IntersectionObserver' in window)) {
            // Fallback: show all
            revealElements.forEach(function(el) {
                el.classList.add('reveal--visible');
            });
            return;
        }

        revealObserver = new IntersectionObserver(function(entries) {
            entries.forEach(function(entry) {
                if (entry.isIntersecting) {
                    entry.target.classList.add('reveal--visible');
                    revealObserver.unobserve(entry.target);
                }
            });
        }, {
            threshold: 0.08,
            rootMargin: '0px 0px -40px 0px'
        });

        revealElements.forEach(function(el) {
            revealObserver.observe(el);
        });
    }

    /**
     * Handle reduced motion preference change
     * @param {MediaQueryListEvent} event - Media query change event
     */
    function handleReducedMotionChange(event) {
        isReducedMotion = event.matches;
        if (isReducedMotion) {
            // Show all reveal elements
            revealElements.forEach(function(el) {
                el.classList.add('reveal--visible');
            });
            if (revealObserver) {
                revealObserver.disconnect();
                revealObserver = null;
            }
        } else {
            // Reinitialize reveals
            initScrollReveals();
        }
    }

    // ============================================================
    // PUBLIC API
    // ============================================================

    const Scroll = {

        /**
         * Initialize the scroll module
         */
        init: function() {
            // Set initial progress ring
            if (progressRing) {
                progressRing.style.strokeDasharray = CIRCUMFERENCE;
            }

            // Back to top button
            if (backToTop) {
                backToTop.setAttribute('aria-hidden', 'true');
                backToTop.addEventListener('click', scrollToTop);
                backToTop.addEventListener('keydown', function(e) {
                    if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        scrollToTop();
                    }
                });
            }

            // Scroll listener (passive for performance)
            window.addEventListener('scroll', handleScroll, { passive: true });
            window.addEventListener('resize', handleScroll, { passive: true });

            // Reduced motion preference
            const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
            motionQuery.addEventListener('change', handleReducedMotionChange);

            // Initialize scroll reveals
            initScrollReveals();

            // Initial update
            updateProgress();

            console.log('✅ Scroll module initialized.');
        },

        /**
         * Reveal all elements immediately
         */
        revealAll: function() {
            revealElements.forEach(function(el) {
                el.classList.add('reveal--visible');
            });
            if (revealObserver) {
                revealObserver.disconnect();
                revealObserver = null;
            }
        },

        /**
         * Scroll to top
         */
        scrollToTop: function() {
            scrollToTop();
        },

        /**
         * Get current scroll progress (0-1)
         * @returns {number} Scroll progress
         */
        getProgress: function() {
            const scrollY = window.pageYOffset || document.documentElement.scrollTop;
            const docHeight = document.documentElement.scrollHeight - window.innerHeight;
            return docHeight > 0 ? Math.min(scrollY / docHeight, 1) : 0;
        },

        /**
         * Update progress manually
         */
        updateProgress: function() {
            updateProgress();
        },

        /**
         * Destroy the scroll module (cleanup)
         */
        destroy: function() {
            if (backToTop) {
                backToTop.removeEventListener('click', scrollToTop);
            }

            window.removeEventListener('scroll', handleScroll);
            window.removeEventListener('resize', handleScroll);

            if (revealObserver) {
                revealObserver.disconnect();
                revealObserver = null;
            }

            const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
            motionQuery.removeEventListener('change', handleReducedMotionChange);

            if (scrollTimeout) {
                cancelAnimationFrame(scrollTimeout);
                scrollTimeout = null;
            }

            console.log('🔄 Scroll module destroyed.');
        }
    };

    // ============================================================
    // EXPOSE TO GLOBAL
    // ============================================================
    if (typeof global.HP === 'undefined') {
        global.HP = {};
    }
    global.HP.Scroll = Scroll;

})(window);