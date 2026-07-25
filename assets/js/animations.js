/**
 * ============================================================
 * HP_ART — Animations
 * Author: Hirusha Praveen
 * Description: Animated counters, floating elements, section
 * dividers, and other scroll-triggered animations.
 * Dependencies: utils.js
 * ============================================================
 */

(function(global) {
    'use strict';

    // ============================================================
    // DOM REFS
    // ============================================================
    const counterElements = document.querySelectorAll('.statistics__number, .fact-card__number, .hero__stat-number, .about-preview__stat-number');
    const floatingElements = document.querySelectorAll('.hero__float');
    const sectionDividers = document.querySelectorAll('.section-divider');

    // ============================================================
    // STATE
    // ============================================================
    let countersAnimated = false;
    let isReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let counterObserver = null;
    let animationFrameId = null;

    // ============================================================
    // PRIVATE FUNCTIONS
    // ============================================================

    /**
     * Animate a single counter from 0 to target value
     * @param {Element} element - The DOM element containing the counter
     * @param {number} target - Target value
     * @param {number} duration - Animation duration in ms
     * @param {number} delay - Delay before starting
     */
    function animateCounter(element, target, duration, delay) {
        if (isReducedMotion) {
            // Immediate display for reduced motion
            element.textContent = target + (target > 1 ? '+' : '');
            return;
        }

        const startTime = performance.now() + delay;
        const startValue = 0;

        function updateCounter(currentTime) {
            if (currentTime < startTime) {
                animationFrameId = requestAnimationFrame(updateCounter);
                return;
            }

            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);
            // Ease-out cubic
            const eased = 1 - Math.pow(1 - progress, 3);
            const current = Math.round(eased * target);

            element.textContent = current + (target > 1 ? '+' : '');

            if (progress < 1) {
                animationFrameId = requestAnimationFrame(updateCounter);
            } else {
                element.textContent = target + (target > 1 ? '+' : '');
            }
        }

        animationFrameId = requestAnimationFrame(updateCounter);
    }

    /**
     * Initialize counter animations with IntersectionObserver
     */
    function initCounters() {
        if (counterElements.length === 0) return;

        if (isReducedMotion) {
            // Show all counters immediately
            counterElements.forEach(function(el) {
                const target = parseInt(el.getAttribute('data-count'), 10);
                if (!isNaN(target)) {
                    el.textContent = target + (target > 1 ? '+' : '');
                }
            });
            return;
        }

        if (!('IntersectionObserver' in window)) {
            // Fallback: animate all counters
            counterElements.forEach(function(el, index) {
                const target = parseInt(el.getAttribute('data-count'), 10);
                if (!isNaN(target)) {
                    animateCounter(el, target, 1500, index * 150);
                }
            });
            return;
        }

        counterObserver = new IntersectionObserver(function(entries) {
            entries.forEach(function(entry) {
                if (entry.isIntersecting && !countersAnimated) {
                    countersAnimated = true;
                    // Find all counters within the observed container
                    const container = entry.target;
                    const counters = container.querySelectorAll('.statistics__number, .fact-card__number, .hero__stat-number, .about-preview__stat-number');
                    counters.forEach(function(el, index) {
                        const target = parseInt(el.getAttribute('data-count'), 10);
                        if (!isNaN(target)) {
                            animateCounter(el, target, 1500, index * 120);
                        }
                    });
                    counterObserver.disconnect();
                }
            });
        }, {
            threshold: 0.2,
            rootMargin: '0px 0px -40px 0px'
        });

        // Find the parent container of counters
        const statsGrid = document.querySelector('.statistics__grid') || document.querySelector('.facts-grid');
        if (statsGrid) {
            counterObserver.observe(statsGrid);
        } else {
            // Fallback: observe each counter individually
            counterElements.forEach(function(el) {
                counterObserver.observe(el);
            });
        }
    }

    /**
     * Initialize floating element animations
     * (CSS handles the actual animation, but we add/remove classes)
     */
    function initFloatingElements() {
        if (isReducedMotion) {
            floatingElements.forEach(function(el) {
                el.style.animation = 'none';
                el.style.opacity = '0.5';
            });
            return;
        }

        // Ensure floating elements have their animations
        // The CSS handles the keyframes, so we just need to make sure they exist
        floatingElements.forEach(function(el) {
            // Set random animation delays for variety
            const randomDelay = (Math.random() * 2).toFixed(1);
            el.style.animationDelay = randomDelay + 's';
        });
    }

    /**
     * Initialize section divider animations
     */
    function initSectionDividers() {
        if (isReducedMotion || sectionDividers.length === 0) return;

        if (!('IntersectionObserver' in window)) {
            sectionDividers.forEach(function(el) {
                el.classList.add('section-divider--visible');
            });
            return;
        }

        const dividerObserver = new IntersectionObserver(function(entries) {
            entries.forEach(function(entry) {
                if (entry.isIntersecting) {
                    entry.target.classList.add('section-divider--visible');
                    dividerObserver.unobserve(entry.target);
                }
            });
        }, {
            threshold: 0.3,
            rootMargin: '0px 0px -40px 0px'
        });

        sectionDividers.forEach(function(el) {
            dividerObserver.observe(el);
        });
    }

    /**
     * Handle reduced motion preference change
     */
    function handleReducedMotionChange(event) {
        isReducedMotion = event.matches;
        if (isReducedMotion) {
            // Stop any running animations
            if (animationFrameId) {
                cancelAnimationFrame(animationFrameId);
                animationFrameId = null;
            }

            // Show all counters immediately
            counterElements.forEach(function(el) {
                const target = parseInt(el.getAttribute('data-count'), 10);
                if (!isNaN(target)) {
                    el.textContent = target + (target > 1 ? '+' : '');
                }
            });

            // Disable floating elements
            floatingElements.forEach(function(el) {
                el.style.animation = 'none';
                el.style.opacity = '0.5';
            });

            if (counterObserver) {
                counterObserver.disconnect();
                counterObserver = null;
            }
        } else {
            // Reinitialize animations
            countersAnimated = false;
            initCounters();
            initFloatingElements();
        }
    }

    // ============================================================
    // PUBLIC API
    // ============================================================

    const Animations = {

        /**
         * Initialize the animations module
         */
        init: function() {
            // Initialize counters
            initCounters();

            // Initialize floating elements
            initFloatingElements();

            // Initialize section dividers
            initSectionDividers();

            // Reduced motion preference
            const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
            motionQuery.addEventListener('change', handleReducedMotionChange);

            console.log('✅ Animations initialized.');
        },

        /**
         * Animate all counters immediately
         */
        animateCounters: function() {
            counterElements.forEach(function(el, index) {
                const target = parseInt(el.getAttribute('data-count'), 10);
                if (!isNaN(target)) {
                    animateCounter(el, target, 1200, index * 100);
                }
            });
        },

        /**
         * Reset counter state
         */
        resetCounters: function() {
            countersAnimated = false;
            counterElements.forEach(function(el) {
                const target = parseInt(el.getAttribute('data-count'), 10);
                if (!isNaN(target)) {
                    el.textContent = '0';
                }
            });
            if (counterObserver) {
                counterObserver.disconnect();
                counterObserver = null;
            }
            initCounters();
        },

        /**
         * Destroy the animations module (cleanup)
         */
        destroy: function() {
            if (animationFrameId) {
                cancelAnimationFrame(animationFrameId);
                animationFrameId = null;
            }

            if (counterObserver) {
                counterObserver.disconnect();
                counterObserver = null;
            }

            const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
            motionQuery.removeEventListener('change', handleReducedMotionChange);

            console.log('🔄 Animations module destroyed.');
        }
    };

    // ============================================================
    // EXPOSE TO GLOBAL
    // ============================================================
    if (typeof global.HP === 'undefined') {
        global.HP = {};
    }
    global.HP.Animations = Animations;


})(window);