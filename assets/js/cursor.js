/**
 * ============================================================
 * HP_ART — Cursor
 * Author: Hirusha Praveen
 * Description: Custom cursor (dot + ring) and mouse glow effect
 * on the hero section. Includes performance optimizations,
 * touch device detection, and reduced motion support.
 * Dependencies: utils.js
 * ============================================================
 */

(function(global) {
    'use strict';

    // ============================================================
    // DOM REFS
    // ============================================================
    const customCursor = document.getElementById('customCursor');
    const customCursorDot = document.getElementById('customCursorDot');
    const customCursorRing = document.getElementById('customCursorRing');
    const mouseGlow = document.getElementById('mouseGlow');
    const hero = document.getElementById('hero');

    // ============================================================
    // STATE
    // ============================================================
    let isEnabled = false;
    let isTouchDevice = false;
    let isReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let isVisible = true;
    let mouseX = 0;
    let mouseY = 0;
    let dotX = 0;
    let dotY = 0;
    let ringX = 0;
    let ringY = 0;
    let animationId = null;
    let isHovering = false;
    let hoverElements = [];

    // ============================================================
    // CONSTANTS
    // ============================================================
    const DOT_SIZE = 6;
    const RING_SIZE = 32;
    const DOT_SPEED = 0.2;
    const RING_SPEED = 0.08;
    const GLOW_SIZE = 300;
    const HOVER_SCALE = 1.5;
    const HOVER_GLOW_INTENSITY = 0.12;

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
     * Update cursor position with smooth following
     */
    function updateCursor() {
        if (!isEnabled || isTouchDevice || isReducedMotion) {
            if (customCursor) {
                customCursor.style.display = 'none';
            }
            if (mouseGlow) {
                mouseGlow.style.display = 'none';
            }
            return;
        }

        // Smooth follow for dot
        dotX += (mouseX - dotX) * DOT_SPEED;
        dotY += (mouseY - dotY) * DOT_SPEED;

        // Smooth follow for ring (slower)
        ringX += (mouseX - ringX) * RING_SPEED;
        ringY += (mouseY - ringY) * RING_SPEED;

        // Update dot
        if (customCursorDot) {
            customCursorDot.style.transform = 'translate(' + (dotX - DOT_SIZE / 2) + 'px, ' + (dotY - DOT_SIZE / 2) + 'px)';
        }

        // Update ring
        if (customCursorRing) {
            const ringSize = isHovering ? RING_SIZE * HOVER_SCALE : RING_SIZE;
            customCursorRing.style.transform = 'translate(' + (ringX - ringSize / 2) + 'px, ' + (ringY - ringSize / 2) + 'px)';
            customCursorRing.style.width = ringSize + 'px';
            customCursorRing.style.height = ringSize + 'px';
            customCursorRing.style.opacity = isHovering ? '0.8' : '0.4';
            customCursorRing.style.borderColor = isHovering ? 'var(--color-cyan)' : 'rgba(255,255,255,0.3)';
        }

        // Update glow (if on hero)
        if (mouseGlow && hero) {
            const heroRect = hero.getBoundingClientRect();
            const isInHero = mouseX >= heroRect.left && mouseX <= heroRect.right &&
                mouseY >= heroRect.top && mouseY <= heroRect.bottom;

            if (isInHero && isVisible) {
                mouseGlow.style.left = mouseX + 'px';
                mouseGlow.style.top = mouseY + 'px';
                mouseGlow.style.display = 'block';
                mouseGlow.classList.add('hero__mouse-glow--visible');
            } else {
                mouseGlow.classList.remove('hero__mouse-glow--visible');
                setTimeout(function() {
                    if (!mouseGlow.classList.contains('hero__mouse-glow--visible')) {
                        mouseGlow.style.display = 'none';
                    }
                }, 300);
            }
        }

        animationId = requestAnimationFrame(updateCursor);
    }

    /**
     * Handle mouse move event
     * @param {MouseEvent} event - Mouse move event
     */
    function handleMouseMove(event) {
        if (isTouchDevice || isReducedMotion) return;

        mouseX = event.clientX;
        mouseY = event.clientY;

        // Show cursor if hidden
        if (customCursor && customCursor.style.display === 'none') {
            customCursor.style.display = 'block';
        }
    }

    /**
     * Handle mouse enter event (show cursor)
     */
    function handleMouseEnter() {
        if (isTouchDevice || isReducedMotion) return;
        if (customCursor) {
            customCursor.style.display = 'block';
        }
        if (mouseGlow && hero) {
            // Will be shown on mousemove if in hero
        }
    }

    /**
     * Handle mouse leave event (hide cursor)
     */
    function handleMouseLeave() {
        if (customCursor) {
            customCursor.style.display = 'none';
        }
        if (mouseGlow) {
            mouseGlow.classList.remove('hero__mouse-glow--visible');
            setTimeout(function() {
                if (!mouseGlow.classList.contains('hero__mouse-glow--visible')) {
                    mouseGlow.style.display = 'none';
                }
            }, 300);
        }
    }

    /**
     * Handle mouse down event (click effect)
     */
    function handleMouseDown() {
        if (isTouchDevice || isReducedMotion) return;
        if (customCursorRing) {
            customCursorRing.style.transform = 'translate(' + (ringX - RING_SIZE / 2) + 'px, ' + (ringY - RING_SIZE / 2) + 'px) scale(0.8)';
            customCursorRing.style.borderColor = 'var(--color-cyan)';
            customCursorRing.style.opacity = '0.9';
        }
    }

    /**
     * Handle mouse up event
     */
    function handleMouseUp() {
        if (isTouchDevice || isReducedMotion) return;
        if (customCursorRing) {
            customCursorRing.style.transform = 'translate(' + (ringX - RING_SIZE / 2) + 'px, ' + (ringY - RING_SIZE / 2) + 'px) scale(1)';
            customCursorRing.style.borderColor = isHovering ? 'var(--color-cyan)' : 'rgba(255,255,255,0.3)';
            customCursorRing.style.opacity = isHovering ? '0.8' : '0.4';
        }
    }

    /**
     * Handle hover on interactive elements
     */
    function setupHoverDetection() {
        // Elements that should trigger the hover effect
        const selectors = [
            'a', 'button', '.btn', '.filter-btn', '.portfolio-card', '.project-card',
            '.service-card', '.testimonial-card', '.glass-card', '.nav-link',
            '.social-link', '.footer__social-link', '.hero__social-link'
        ];

        hoverElements = document.querySelectorAll(selectors.join(','));

        hoverElements.forEach(function(el) {
            el.addEventListener('mouseenter', function() {
                isHovering = true;
                if (customCursorRing) {
                    customCursorRing.style.transition = 'all 0.15s ease';
                }
            });
            el.addEventListener('mouseleave', function() {
                isHovering = false;
                if (customCursorRing) {
                    customCursorRing.style.transition = 'all 0.3s ease';
                }
            });
        });

        // Observe for dynamically added elements
        if ('MutationObserver' in window) {
            const observer = new MutationObserver(function() {
                // Re-check for new elements
                const newElements = document.querySelectorAll(selectors.join(','));
                newElements.forEach(function(el) {
                    // Only add listeners if not already added
                    if (!el.dataset.cursorHover) {
                        el.dataset.cursorHover = 'true';
                        el.addEventListener('mouseenter', function() {
                            isHovering = true;
                            if (customCursorRing) {
                                customCursorRing.style.transition = 'all 0.15s ease';
                            }
                        });
                        el.addEventListener('mouseleave', function() {
                            isHovering = false;
                            if (customCursorRing) {
                                customCursorRing.style.transition = 'all 0.3s ease';
                            }
                        });
                    }
                });
                hoverElements = newElements;
            });

            observer.observe(document.body, {
                childList: true,
                subtree: true
            });
        }
    }

    /**
     * Handle reduced motion preference change
     */
    function handleReducedMotionChange(event) {
        isReducedMotion = event.matches;
        if (isReducedMotion) {
            // Hide cursor and disable tracking
            if (customCursor) {
                customCursor.style.display = 'none';
            }
            if (mouseGlow) {
                mouseGlow.style.display = 'none';
            }
            if (animationId) {
                cancelAnimationFrame(animationId);
                animationId = null;
            }
        } else if (!isTouchDevice) {
            // Re-enable cursor
            if (customCursor) {
                customCursor.style.display = 'block';
            }
            if (!animationId) {
                animationId = requestAnimationFrame(updateCursor);
            }
        }
    }

    /**
     * Handle window resize (re-check touch device)
     */
    function handleResize() {
        const wasTouch = isTouchDevice;
        isTouchDevice = detectTouch();

        if (isTouchDevice && !wasTouch) {
            // Just switched to touch — hide cursor
            if (customCursor) {
                customCursor.style.display = 'none';
            }
            if (mouseGlow) {
                mouseGlow.style.display = 'none';
            }
            if (animationId) {
                cancelAnimationFrame(animationId);
                animationId = null;
            }
        } else if (!isTouchDevice && wasTouch) {
            // Just switched to mouse — show cursor
            if (customCursor && !isReducedMotion) {
                customCursor.style.display = 'block';
            }
            if (!animationId && !isReducedMotion) {
                animationId = requestAnimationFrame(updateCursor);
            }
        }
    }

    /**
     * Check if cursor is in the viewport (performance optimization)
     */
    function updateVisibility() {
        if (!hero) return;
        const rect = hero.getBoundingClientRect();
        const windowHeight = window.innerHeight || document.documentElement.clientHeight;
        isVisible = rect.bottom > 0 && rect.top < windowHeight + 100;

        if (!isVisible && mouseGlow) {
            mouseGlow.classList.remove('hero__mouse-glow--visible');
            setTimeout(function() {
                if (!mouseGlow.classList.contains('hero__mouse-glow--visible')) {
                    mouseGlow.style.display = 'none';
                }
            }, 300);
        }
    }

    // ============================================================
    // PUBLIC API
    // ============================================================

    const Cursor = {

        /**
         * Initialize the cursor module
         */
        init: function() {
            // Detect touch device
            isTouchDevice = detectTouch();

            // Check for reduced motion
            if (isReducedMotion || isTouchDevice) {
                if (customCursor) {
                    customCursor.style.display = 'none';
                }
                if (mouseGlow) {
                    mouseGlow.style.display = 'none';
                }
                console.log('✅ Cursor disabled (reduced motion or touch device).');
                return;
            }

            // Create cursor elements if they don't exist
            if (!customCursor) {
                const cursorEl = document.createElement('div');
                cursorEl.id = 'customCursor';
                cursorEl.style.cssText = 'position:fixed;top:0;left:0;pointer-events:none;z-index:9999;display:block;';
                cursorEl.style.display = 'none'; // Hidden initially

                const dot = document.createElement('div');
                dot.id = 'customCursorDot';
                dot.style.cssText = 'position:absolute;width:6px;height:6px;border-radius:50%;background:#00E5FF;box-shadow:0 0 20px rgba(0,229,255,0.3);';

                const ring = document.createElement('div');
                ring.id = 'customCursorRing';
                ring.style.cssText = 'position:absolute;width:32px;height:32px;border-radius:50%;border:1.5px solid rgba(255,255,255,0.3);transition:all 0.3s ease;';

                cursorEl.appendChild(dot);
                cursorEl.appendChild(ring);
                document.body.appendChild(cursorEl);

                // Update DOM refs
                global.customCursor = document.getElementById('customCursor');
                global.customCursorDot = document.getElementById('customCursorDot');
                global.customCursorRing = document.getElementById('customCursorRing');
            }

            // Set initial state
            if (customCursor) {
                customCursor.style.display = 'none';
            }

            // Event listeners
            document.addEventListener('mousemove', handleMouseMove, { passive: true });
            document.addEventListener('mouseenter', handleMouseEnter, { passive: true });
            document.addEventListener('mouseleave', handleMouseLeave, { passive: true });
            document.addEventListener('mousedown', handleMouseDown, { passive: true });
            document.addEventListener('mouseup', handleMouseUp, { passive: true });

            window.addEventListener('resize', handleResize, { passive: true });
            window.addEventListener('scroll', updateVisibility, { passive: true });

            // Reduced motion preference
            const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
            motionQuery.addEventListener('change', handleReducedMotionChange);

            // Setup hover detection
            setupHoverDetection();

            // Initial visibility check
            updateVisibility();

            // Start animation loop
            isEnabled = true;
            animationId = requestAnimationFrame(updateCursor);

            console.log('✅ Custom cursor initialized.');
        },

        /**
         * Enable or disable the custom cursor
         * @param {boolean} enable - Enable or disable
         */
        setEnabled: function(enable) {
            if (enable && !isTouchDevice && !isReducedMotion) {
                isEnabled = true;
                if (customCursor) {
                    customCursor.style.display = 'block';
                }
                if (!animationId) {
                    animationId = requestAnimationFrame(updateCursor);
                }
            } else {
                isEnabled = false;
                if (customCursor) {
                    customCursor.style.display = 'none';
                }
                if (mouseGlow) {
                    mouseGlow.style.display = 'none';
                }
                if (animationId) {
                    cancelAnimationFrame(animationId);
                    animationId = null;
                }
            }
        },

        /**
         * Manually update cursor position (for external control)
         * @param {number} x - X position
         * @param {number} y - Y position
         */
        setPosition: function(x, y) {
            mouseX = x;
            mouseY = y;
        },

        /**
         * Destroy the cursor module (cleanup)
         */
        destroy: function() {
            document.removeEventListener('mousemove', handleMouseMove);
            document.removeEventListener('mouseenter', handleMouseEnter);
            document.removeEventListener('mouseleave', handleMouseLeave);
            document.removeEventListener('mousedown', handleMouseDown);
            document.removeEventListener('mouseup', handleMouseUp);
            window.removeEventListener('resize', handleResize);
            window.removeEventListener('scroll', updateVisibility);

            const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
            motionQuery.removeEventListener('change', handleReducedMotionChange);

            if (animationId) {
                cancelAnimationFrame(animationId);
                animationId = null;
            }

            isEnabled = false;

            // Remove custom cursor from DOM
            if (customCursor) {
                customCursor.style.display = 'none';
            }

            // Remove hover listeners
            hoverElements.forEach(function(el) {
                el.removeEventListener('mouseenter', function() {});
                el.removeEventListener('mouseleave', function() {});
            });

            console.log('🔄 Custom cursor destroyed.');
        }
    };

    // ============================================================
    // EXPOSE TO GLOBAL
    // ============================================================
    if (typeof global.HP === 'undefined') {
        global.HP = {};
    }
    global.HP.Cursor = Cursor;

})(window);