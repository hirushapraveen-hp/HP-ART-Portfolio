/**
 * ============================================================
 * HP_ART — Navigation
 * Author: Hirusha Praveen
 * Description: Sticky navbar, mobile menu, scroll spy,
 * and keyboard accessibility for navigation.
 * Dependencies: utils.js
 * ============================================================
 */

(function(global) {
    'use strict';

    // ============================================================
    // DOM REFS
    // ============================================================
    const navbar = document.getElementById('navbar');
    const navToggle = document.getElementById('navToggle');
    const navLinks = document.getElementById('navLinks');
    const mobileMenu = document.getElementById('mobileMenu');
    const mobileOverlay = document.getElementById('mobileOverlay');
    const desktopLinks = document.querySelectorAll('.navbar__link:not(.navbar__link--cta)');
    const mobileLinks = document.querySelectorAll('.navbar__mobile-link');

    // ============================================================
    // STATE
    // ============================================================
    let isMenuOpen = false;
    let previousFocus = null;
    let lastScrollY = 0;
    let scrollTimeout = null;

    // ============================================================
    // PRIVATE FUNCTIONS
    // ============================================================

    /**
     * Toggle the mobile menu open/closed
     * @param {boolean} open - Force open or close state
     */
    function toggleMenu(open) {
        const shouldOpen = (typeof open === 'boolean') ? open : !isMenuOpen;

        if (shouldOpen === isMenuOpen) return;

        isMenuOpen = shouldOpen;

        // Toggle classes
        navToggle.classList.toggle('navbar__toggle--open', isMenuOpen);
        mobileMenu.classList.toggle('navbar__mobile-menu--open', isMenuOpen);
        mobileOverlay.classList.toggle('navbar__mobile-overlay--open', isMenuOpen);

        // Update ARIA
        navToggle.setAttribute('aria-expanded', isMenuOpen ? 'true' : 'false');

        // Manage body scroll
        document.body.style.overflow = isMenuOpen ? 'hidden' : '';

        // Focus management
        if (isMenuOpen) {
            previousFocus = document.activeElement;
            // Focus the first link in the mobile menu
            const firstLink = mobileMenu.querySelector('.navbar__mobile-link');
            if (firstLink) {
                setTimeout(function() {
                    firstLink.focus();
                }, 50);
            }
        } else {
            if (previousFocus) {
                setTimeout(function() {
                    previousFocus.focus();
                    previousFocus = null;
                }, 50);
            } else {
                navToggle.focus();
            }
        }
    }

    /**
     * Close the mobile menu
     */
    function closeMenu() {
        if (isMenuOpen) {
            toggleMenu(false);
        }
    }

    /**
     * Handle scroll for sticky navbar
     */
    function handleScroll() {
        if (scrollTimeout) {
            cancelAnimationFrame(scrollTimeout);
        }

        scrollTimeout = requestAnimationFrame(function() {
            const scrollY = window.pageYOffset || document.documentElement.scrollTop;

            if (scrollY > 40) {
                navbar.classList.add('navbar--scrolled');
            } else {
                navbar.classList.remove('navbar--scrolled');
            }

            lastScrollY = scrollY;
            scrollTimeout = null;
        });
    }

    /**
     * Update the active link based on current URL
     */
    function updateActiveLink() {
        const currentPath = window.location.pathname || '/';

        // Desktop links
        desktopLinks.forEach(function(link) {
            const href = link.getAttribute('href') || '';
            link.classList.remove('navbar__link--active');
            link.removeAttribute('aria-current');

            let isMatch = false;
            // Handle root path
            if (href === currentPath) {
                isMatch = true;
            } else if (currentPath === '/' && href === '/') {
                isMatch = true;
            } else if (href === '/index.html' && currentPath === '/') {
                isMatch = true;
            } else if (href !== '/' && href !== '' && currentPath.startsWith(href)) {
                isMatch = true;
            }

            if (isMatch) {
                link.classList.add('navbar__link--active');
                link.setAttribute('aria-current', 'page');
            }
        });

        // Mobile links
        mobileLinks.forEach(function(link) {
            const href = link.getAttribute('href') || '';
            link.classList.remove('navbar__mobile-link--active');
            link.removeAttribute('aria-current');

            let isMatch = false;
            if (href === currentPath) {
                isMatch = true;
            } else if (currentPath === '/' && href === '/') {
                isMatch = true;
            } else if (href === '/index.html' && currentPath === '/') {
                isMatch = true;
            } else if (href !== '/' && href !== '' && currentPath.startsWith(href)) {
                isMatch = true;
            }

            if (isMatch) {
                link.classList.add('navbar__mobile-link--active');
                link.setAttribute('aria-current', 'page');
            }
        });
    }

    /**
     * Trap focus inside the mobile menu
     * @param {FocusEvent} event - Focus event
     */
    function handleFocusTrap(event) {
        if (!isMenuOpen) return;

        const focusableElements = mobileMenu.querySelectorAll(
            'a[href], button:not([disabled]), [tabindex="0"]'
        );

        if (focusableElements.length === 0) return;

        const firstElement = focusableElements[0];
        const lastElement = focusableElements[focusableElements.length - 1];

        if (!mobileMenu.contains(event.target)) {
            firstElement.focus();
            event.preventDefault();
            return;
        }

        if (event.shiftKey && event.target === firstElement) {
            lastElement.focus();
            event.preventDefault();
        }

        if (!event.shiftKey && event.target === lastElement) {
            firstElement.focus();
            event.preventDefault();
        }
    }

    /**
     * Handle keyboard events for the mobile menu
     * @param {KeyboardEvent} event - Keyboard event
     */
    function handleKeydown(event) {
        // Escape closes the menu
        if (event.key === 'Escape' && isMenuOpen) {
            closeMenu();
            event.preventDefault();
        }
    }

    // ============================================================
    // PUBLIC API
    // ============================================================

    const Navigation = {

        /**
         * Initialize the navigation module
         */
        init: function() {
            // Check if elements exist
            if (!navbar || !navToggle || !mobileMenu) {
                console.warn('⚠️ Navigation elements not found.');
                return;
            }

            // Set initial state
            navToggle.setAttribute('aria-expanded', 'false');
            mobileMenu.setAttribute('aria-hidden', 'true');

            // Event listeners
            navToggle.addEventListener('click', function(event) {
                event.stopPropagation();
                toggleMenu();
            });

            mobileOverlay.addEventListener('click', closeMenu);

            // Close menu on resize to desktop
            window.addEventListener('resize', function() {
                if (window.innerWidth >= 1024 && isMenuOpen) {
                    closeMenu();
                }
            });

            // Click outside to close
            document.addEventListener('click', function(event) {
                if (!isMenuOpen) return;
                const target = event.target;
                if (!mobileMenu.contains(target) && !navToggle.contains(target)) {
                    closeMenu();
                }
            });

            // Focus trap
            mobileMenu.addEventListener('focusin', handleFocusTrap);

            // Keyboard events
            document.addEventListener('keydown', handleKeydown);

            // Scroll handler
            window.addEventListener('scroll', handleScroll, { passive: true });

            // Update active link on navigation
            updateActiveLink();
            window.addEventListener('popstate', updateActiveLink);

            // Initial scroll check
            handleScroll();

            console.log('✅ Navigation initialized.');
        },

        /**
         * Open the mobile menu
         */
        openMenu: function() {
            toggleMenu(true);
        },

        /**
         * Close the mobile menu
         */
        closeMenu: function() {
            closeMenu();
        },

        /**
         * Toggle the mobile menu
         */
        toggleMenu: function() {
            toggleMenu();
        },

        /**
         * Check if mobile menu is open
         * @returns {boolean} True if menu is open
         */
        isMenuOpen: function() {
            return isMenuOpen;
        },

        /**
         * Update the active link
         */
        updateActive: function() {
            updateActiveLink();
        },

        /**
         * Destroy the navigation module (cleanup)
         */
        destroy: function() {
            navToggle.removeEventListener('click', toggleMenu);
            mobileOverlay.removeEventListener('click', closeMenu);
            document.removeEventListener('click', closeMenu);
            document.removeEventListener('keydown', handleKeydown);
            window.removeEventListener('scroll', handleScroll);
            window.removeEventListener('popstate', updateActiveLink);

            if (scrollTimeout) {
                cancelAnimationFrame(scrollTimeout);
                scrollTimeout = null;
            }

            // Reset state
            isMenuOpen = false;
            document.body.style.overflow = '';

            console.log('🔄 Navigation destroyed.');
        }
    };

    // ============================================================
    // EXPOSE TO GLOBAL
    // ============================================================
    if (typeof global.HP === 'undefined') {
        global.HP = {};
    }
    global.HP.Navigation = Navigation;

})(window);