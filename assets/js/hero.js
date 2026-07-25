/**
 * ============================================================
 * HP_ART — Hero Animations
 * Author: Hirusha Praveen
 * Description: Aurora background, mouse glow, avatar float,
 * and typing effect for the hero section.
 * Dependencies: utils.js
 * ============================================================
 */

(function(global) {
    'use strict';

    // ============================================================
    // DOM REFS
    // ============================================================
    const hero = document.getElementById('hero');
    const mouseGlow = document.getElementById('mouseGlow');
    const heroTitle = document.querySelector('.hero__title .gradient-text');
    const heroSubtitle = document.querySelector('.hero__subtitle');

    // ============================================================
    // STATE
    // ============================================================
    let isTouchDevice = false;
    let isVisible = true;
    let isReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let glowTimeout = null;
    let lastMoveTime = 0;
    const THROTTLE_DELAY = 16; // ~60fps

    // ============================================================
    // PRIVATE FUNCTIONS
    // ============================================================

    /**
     * Detect if the device is touch-enabled
     * @returns {boolean} True if touch is supported
     */
    function detectTouch() {
        return ('ontouchstart' in window) ||
            (navigator.maxTouchPoints > 0) ||
            (window.matchMedia && window.matchMedia('(pointer: coarse)').matches);
    }

    /**
     * Handle mouse move for the glow effect
     * @param {MouseEvent} event - Mouse move event
     */
    function handleMouseMove(event) {
        if (isTouchDevice || !mouseGlow || !isVisible) return;

        // Throttle for performance
        const now = performance.now();
        if (now - lastMoveTime < THROTTLE_DELAY) return;
        lastMoveTime = now;

        const x = event.clientX;
        const y = event.clientY;

        mouseGlow.style.left = x + 'px';
        mouseGlow.style.top = y + 'px';

        if (!mouseGlow.classList.contains('hero__mouse-glow--visible')) {
            mouseGlow.classList.add('hero__mouse-glow--visible');
        }
    }

    /**
     * Hide the glow on mouse leave
     */
    function handleMouseLeave() {
        if (glowTimeout) {
            clearTimeout(glowTimeout);
        }
        if (mouseGlow) {
            mouseGlow.classList.remove('hero__mouse-glow--visible');
        }
    }

    /**
     * Show the glow on mouse enter
     */
    function handleMouseEnter() {
        if (glowTimeout) {
            clearTimeout(glowTimeout);
        }
        // The glow will appear on mousemove
    }

    /**
     * Check if hero is in viewport and update visibility
     */
    function updateVisibility() {
        if (!hero) return;
        const rect = hero.getBoundingClientRect();
        const windowHeight = window.innerHeight || document.documentElement.clientHeight;
        isVisible = rect.bottom > 0 && rect.top < windowHeight + 100;

        if (!isVisible && mouseGlow) {
            mouseGlow.classList.remove('hero__mouse-glow--visible');
        }
    }

    /**
     * Initialize the typing effect for the hero subtitle
     * Optional: can be enabled/disabled via data attribute
     */
    function initTypingEffect() {
        if (isReducedMotion) return;
        if (!heroSubtitle) return;

        // Check if typing effect is enabled via data attribute
        const enableTyping = heroSubtitle.dataset.typing !== 'false';

        if (!enableTyping) return;

        const originalText = heroSubtitle.textContent;
        if (!originalText) return;

        // Clear the text
        heroSubtitle.textContent = '';

        let charIndex = 0;
        const typingSpeed = 30; // ms per character

        function typeChar() {
            if (charIndex < originalText.length) {
                heroSubtitle.textContent += originalText.charAt(charIndex);
                charIndex++;
                setTimeout(typeChar, typingSpeed);
            } else {
                // Add blinking cursor after typing completes
                heroSubtitle.style.borderRight = '2px solid var(--color-cyan)';
                heroSubtitle.style.animation = 'blinkCursor 0.8s step-end infinite';
                // Remove cursor after 3 seconds
                setTimeout(function() {
                    heroSubtitle.style.borderRight = 'none';
                    heroSubtitle.style.animation = 'none';
                }, 3000);
            }
        }

        // Start typing with a small delay
        setTimeout(typeChar, 500);
    }

    /**
     * Initialize visibility observer for the hero
     */
    function initVisibilityObserver() {
        if (!('IntersectionObserver' in window)) return;

        const observer = new IntersectionObserver(function(entries) {
            entries.forEach(function(entry) {
                isVisible = entry.isIntersecting;
                if (!isVisible && mouseGlow) {
                    mouseGlow.classList.remove('hero__mouse-glow--visible');
                }
            });
        }, {
            threshold: 0.1,
            rootMargin: '0px 0px 100px 0px'
        });

        if (hero) {
            observer.observe(hero);
        }
    }

    /**
     * Handle window resize — recheck touch device
     */
    function handleResize() {
        const wasTouch = isTouchDevice;
        isTouchDevice = detectTouch();

        if (isTouchDevice && !wasTouch) {
            // Just switched to touch — hide glow
            if (mouseGlow) {
                mouseGlow.style.display = 'none';
                mouseGlow.classList.remove('hero__mouse-glow--visible');
            }
        } else if (!isTouchDevice && wasTouch) {
            // Just switched to mouse — show glow
            if (mouseGlow) {
                mouseGlow.style.display = 'block';
            }
        }
    }

    /**
     * Handle reduced motion preference change
     */
    function handleReducedMotionChange(event) {
        isReducedMotion = event.matches;
        if (isReducedMotion) {
            // Disable mouse glow if reduced motion is preferred
            if (mouseGlow) {
                mouseGlow.style.display = 'none';
                mouseGlow.classList.remove('hero__mouse-glow--visible');
            }
            // Skip typing effect
        } else {
            if (mouseGlow && !isTouchDevice) {
                mouseGlow.style.display = 'block';
            }
            // Re-init typing if not already done
            if (heroSubtitle && heroSubtitle.textContent === '') {
                initTypingEffect();
            }
        }
    }

    // ============================================================
    // PUBLIC API
    // ============================================================

    const Hero = {

        /**
         * Initialize the hero module
         */
        init: function() {
            // Detect touch device
            isTouchDevice = detectTouch();

            // Check for reduced motion
            if (isReducedMotion) {
                if (mouseGlow) {
                    mouseGlow.style.display = 'none';
                }
                // Show subtitle without typing
                if (heroSubtitle && heroSubtitle.dataset.typing !== 'false') {
                    // Ensure full text is visible
                    heroSubtitle.style.opacity = '1';
                }
                console.log('✅ Hero initialized with reduced motion.');
                return;
            }

            // Mouse glow
            if (mouseGlow && !isTouchDevice) {
                mouseGlow.style.display = 'block';
                mouseGlow.style.left = '50%';
                mouseGlow.style.top = '50%';

                document.addEventListener('mousemove', handleMouseMove, { passive: true });
                document.addEventListener('mouseleave', handleMouseLeave, { passive: true });
                document.addEventListener('mouseenter', handleMouseEnter, { passive: true });
            } else if (mouseGlow) {
                mouseGlow.style.display = 'none';
            }

            // Typing effect
            initTypingEffect();

            // Visibility observer
            initVisibilityObserver();

            // Resize handler
            window.addEventListener('resize', handleResize, { passive: true });

            // Reduced motion preference
            const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
            motionQuery.addEventListener('change', handleReducedMotionChange);

            // Update visibility on scroll
            window.addEventListener('scroll', updateVisibility, { passive: true });

            // Initial visibility check
            updateVisibility();

            console.log('✅ Hero animations initialized.');
        },

        /**
         * Enable or disable mouse glow
         * @param {boolean} enable - Enable or disable glow
         */
        setGlow: function(enable) {
            if (!mouseGlow) return;
            if (enable && !isTouchDevice && !isReducedMotion) {
                mouseGlow.style.display = 'block';
                mouseGlow.classList.add('hero__mouse-glow--visible');
            } else {
                mouseGlow.style.display = 'none';
                mouseGlow.classList.remove('hero__mouse-glow--visible');
            }
        },

        /**
         * Trigger typing effect manually
         */
        typeText: function() {
            if (isReducedMotion) return;
            if (heroSubtitle) {
                heroSubtitle.textContent = '';
                // Re-run typing effect
                const originalText = heroSubtitle.dataset.originalText || heroSubtitle.textContent;
                if (originalText) {
                    heroSubtitle.dataset.originalText = originalText;
                    initTypingEffect();
                }
            }
        },

        /**
         * Destroy the hero module (cleanup)
         */
        destroy: function() {
            document.removeEventListener('mousemove', handleMouseMove);
            document.removeEventListener('mouseleave', handleMouseLeave);
            document.removeEventListener('mouseenter', handleMouseEnter);
            window.removeEventListener('resize', handleResize);
            window.removeEventListener('scroll', updateVisibility);

            const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
            motionQuery.removeEventListener('change', handleReducedMotionChange);

            if (glowTimeout) {
                clearTimeout(glowTimeout);
                glowTimeout = null;
            }

            console.log('🔄 Hero module destroyed.');
        }
    };

    // ============================================================
    // EXPOSE TO GLOBAL
    // ============================================================
    if (typeof global.HP === 'undefined') {
        global.HP = {};
    }
    global.HP.Hero = Hero;

})(window);