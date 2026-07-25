/**
 * ============================================================
 * HP_ART — Accordion (FAQ)
 * Author: Hirusha Praveen
 * Description: FAQ accordion with expand/collapse, smooth height
 * transitions, keyboard accessibility, and ARIA support.
 * Dependencies: utils.js
 * ============================================================
 */

(function(global) {
    'use strict';

    // ============================================================
    // DOM REFS
    // ============================================================
    const faqItems = document.querySelectorAll('.faq-item, .accordion-item');

    // ============================================================
    // STATE
    // ============================================================
    let isReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // ============================================================
    // PRIVATE FUNCTIONS
    // ============================================================

    /**
     * Toggle a single accordion item
     * @param {Element} item - The accordion item element
     * @param {boolean} expand - Force expand or collapse
     */
    function toggleItem(item, expand) {
        const button = item.querySelector('.faq-item__question, .accordion-item__header');
        const body = item.querySelector('.faq-item__answer, .accordion-item__body');

        if (!button || !body) return;

        const isOpen = item.classList.contains('faq-item--open') || item.classList.contains('accordion-item--open');

        // Determine if we should open or close
        const shouldOpen = (typeof expand === 'boolean') ? expand : !isOpen;

        if (shouldOpen === isOpen) return;

        // Toggle the item
        if (shouldOpen) {
            item.classList.add('faq-item--open');
            item.classList.add('accordion-item--open');
            button.setAttribute('aria-expanded', 'true');

            // Set max-height for smooth transition
            const scrollHeight = body.scrollHeight;
            body.style.maxHeight = scrollHeight + 'px';

            // Focus the body for better UX
            setTimeout(function() {
                body.setAttribute('tabindex', '-1');
                body.focus({ preventScroll: true });
            }, 150);
        } else {
            body.style.maxHeight = '0px';
            item.classList.remove('faq-item--open');
            item.classList.remove('accordion-item--open');
            button.setAttribute('aria-expanded', 'false');

            // Remove focus from body after collapse
            setTimeout(function() {
                body.removeAttribute('tabindex');
            }, 400);
        }
    }

    /**
     * Close all accordion items
     */
    function closeAll() {
        faqItems.forEach(function(item) {
            toggleItem(item, false);
        });
    }

    /**
     * Open a specific accordion item
     * @param {number} index - Index of the item to open
     */
    function openItem(index) {
        if (index >= 0 && index < faqItems.length) {
            // Close all others first
            faqItems.forEach(function(item, i) {
                if (i !== index) {
                    toggleItem(item, false);
                }
            });
            toggleItem(faqItems[index], true);
        }
    }

    /**
     * Handle click on accordion header
     * @param {Event} event - Click event
     */
    function handleClick(event) {
        const button = event.currentTarget;
        const item = button.closest('.faq-item, .accordion-item');
        if (!item) return;

        // Check if item should be exclusive (close others when opening)
        const isExclusive = item.dataset.exclusive !== 'false';

        if (isExclusive) {
            // Close all other items
            faqItems.forEach(function(other) {
                if (other !== item) {
                    toggleItem(other, false);
                }
            });
        }

        // Toggle this item
        toggleItem(item);
    }

    /**
     * Handle keyboard events for accordion
     * @param {KeyboardEvent} event - Keyboard event
     */
    function handleKeydown(event) {
        const button = event.currentTarget;
        const item = button.closest('.faq-item, .accordion-item');
        if (!item) return;

        const isOpen = item.classList.contains('faq-item--open') || item.classList.contains('accordion-item--open');

        // Escape closes the current item
        if (event.key === 'Escape' && isOpen) {
            event.preventDefault();
            toggleItem(item, false);
            button.focus();
            return;
        }

        // Enter or Space toggles (already handled by click)
        if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            button.click();
            return;
        }

        // Arrow keys for navigation between items
        const items = Array.from(faqItems);
        const currentIndex = items.indexOf(item);

        if (event.key === 'ArrowDown' || event.key === 'ArrowRight') {
            event.preventDefault();
            const nextIndex = (currentIndex + 1) % items.length;
            const nextButton = items[nextIndex].querySelector('.faq-item__question, .accordion-item__header');
            if (nextButton) {
                nextButton.focus();
            }
        } else if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') {
            event.preventDefault();
            const prevIndex = (currentIndex - 1 + items.length) % items.length;
            const prevButton = items[prevIndex].querySelector('.faq-item__question, .accordion-item__header');
            if (prevButton) {
                prevButton.focus();
            }
        }

        // Home goes to first item
        if (event.key === 'Home') {
            event.preventDefault();
            const firstButton = items[0].querySelector('.faq-item__question, .accordion-item__header');
            if (firstButton) {
                firstButton.focus();
            }
        }

        // End goes to last item
        if (event.key === 'End') {
            event.preventDefault();
            const lastButton = items[items.length - 1].querySelector('.faq-item__question, .accordion-item__header');
            if (lastButton) {
                lastButton.focus();
            }
        }
    }

    /**
     * Handle reduced motion preference change
     */
    function handleReducedMotionChange(event) {
        isReducedMotion = event.matches;
        // Adjust transitions for smoothness
        faqItems.forEach(function(item) {
            const body = item.querySelector('.faq-item__answer, .accordion-item__body');
            if (body) {
                if (isReducedMotion) {
                    body.style.transitionDuration = '0.01ms';
                } else {
                    body.style.transitionDuration = '';
                }
            }
        });
    }

    // ============================================================
    // PUBLIC API
    // ============================================================

    const Accordion = {

        /**
         * Initialize the accordion
         */
        init: function() {
            if (faqItems.length === 0) {
                console.warn('⚠️ Accordion: No FAQ items found.');
                return;
            }

            // Set initial ARIA attributes and state
            faqItems.forEach(function(item, index) {
                const button = item.querySelector('.faq-item__question, .accordion-item__header');
                const body = item.querySelector('.faq-item__answer, .accordion-item__body');

                if (button && body) {
                    // Set ARIA attributes
                    const isOpen = item.classList.contains('faq-item--open') || item.classList.contains('accordion-item--open');
                    button.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
                    button.setAttribute('aria-controls', 'faq-answer-' + index);

                    // Set ID on body for ARIA relationship
                    body.id = 'faq-answer-' + index;
                    body.setAttribute('role', 'region');
                    body.setAttribute('aria-labelledby', button.id || 'faq-question-' + index);

                    // Set ID on button if not set
                    if (!button.id) {
                        button.id = 'faq-question-' + index;
                    }

                    // Initialize height
                    if (isOpen) {
                        const scrollHeight = body.scrollHeight;
                        body.style.maxHeight = scrollHeight + 'px';
                    } else {
                        body.style.maxHeight = '0px';
                    }

                    // Event listeners
                    button.addEventListener('click', handleClick);
                    button.addEventListener('keydown', handleKeydown);
                }
            });

            // Reduced motion preference
            const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
            motionQuery.addEventListener('change', handleReducedMotionChange);

            // If reduced motion is preferred, disable transitions
            if (isReducedMotion) {
                faqItems.forEach(function(item) {
                    const body = item.querySelector('.faq-item__answer, .accordion-item__body');
                    if (body) {
                        body.style.transitionDuration = '0.01ms';
                    }
                });
            }

            console.log('✅ Accordion initialized. ' + faqItems.length + ' items.');
        },

        /**
         * Open a specific item by index
         * @param {number} index - Item index
         */
        open: function(index) {
            openItem(index);
        },

        /**
         * Close all items
         */
        closeAll: function() {
            closeAll();
        },

        /**
         * Toggle a specific item by index
         * @param {number} index - Item index
         */
        toggle: function(index) {
            if (index >= 0 && index < faqItems.length) {
                toggleItem(faqItems[index]);
            }
        },

        /**
         * Get the number of accordion items
         * @returns {number} Total items
         */
        getCount: function() {
            return faqItems.length;
        },

        /**
         * Check if an item is open
         * @param {number} index - Item index
         * @returns {boolean} True if open
         */
        isOpen: function(index) {
            if (index >= 0 && index < faqItems.length) {
                return faqItems[index].classList.contains('faq-item--open') ||
                    faqItems[index].classList.contains('accordion-item--open');
            }
            return false;
        },

        /**
         * Destroy the accordion (cleanup)
         */
        destroy: function() {
            faqItems.forEach(function(item) {
                const button = item.querySelector('.faq-item__question, .accordion-item__header');
                if (button) {
                    button.removeEventListener('click', handleClick);
                    button.removeEventListener('keydown', handleKeydown);
                }
            });

            const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
            motionQuery.removeEventListener('change', handleReducedMotionChange);

            console.log('🔄 Accordion destroyed.');
        }
    };

    // ============================================================
    // EXPOSE TO GLOBAL
    // ============================================================
    if (typeof global.HP === 'undefined') {
        global.HP = {};
    }
    global.HP.Accordion = Accordion;

})(window);