/**
 * ============================================================
 * HP_ART — Main Entry Point
 * Author: Hirusha Praveen
 * Description: Orchestrates all module initialization & Transitions
 * Dependencies: utils.js, all module files
 * ============================================================
 */

(function(global) {
    'use strict';

    const HP = global.HP || {};
    global.HP = HP;

    let isInitialized = false;
    let isLoaderHidden = false;

    function init() {
        if (isInitialized) return;
        isInitialized = true;

        const prefersReducedMotion = HP.Utils.prefersReducedMotion();

        if (HP.Loader) HP.Loader.init();
        if (HP.Navigation) HP.Navigation.init();
        if (HP.Scroll) HP.Scroll.init();
        if (HP.Cursor && !prefersReducedMotion) HP.Cursor.init();
        if (HP.Animations) HP.Animations.init();
        if (HP.Theme) HP.Theme.init();
        if (HP.Portfolio) HP.Portfolio.init();
        if (HP.FAQ) HP.FAQ.init();
        if (HP.Contact) HP.Contact.init();

        console.log('✅ HP_ART initialized successfully.');
        document.dispatchEvent(new CustomEvent('hp:init'));
    }

    function hideLoader() {
        if (isLoaderHidden) return;
        isLoaderHidden = true;
        const loader = document.getElementById('loader');
        if (loader) {
            loader.classList.add('loader--hidden');
        }
    }

    function onDOMReady() {
        init();
        setTimeout(hideLoader, 500);
    }

    // ============================================================
    // PREMIUM PAGE TRANSITIONS & BACK BUTTON LOGIC
    // ============================================================

    function handleLinkClick(event) {
        const target = event.currentTarget;
        const href = target.getAttribute('href');

        if (!href || href.startsWith('http') || href.startsWith('#') || href.startsWith('javascript:') || href.startsWith('mailto:') || href.startsWith('tel:')) {
            return;
        }

        const linkUrl = new URL(href, window.location.origin);
        if (linkUrl.origin !== window.location.origin) return;

        event.preventDefault();

        const mainContent = document.getElementById('main-content');
        if (mainContent) {
            // Apply CSS fade out
            mainContent.classList.add('page-fade-out');
        }

        setTimeout(function() {
            window.location.href = href;
        }, 350); // Matches CSS transition time
    }

    function setupPageTransitions() {
        const links = document.querySelectorAll('a:not([data-no-transition])');
        links.forEach(function(link) {
            if (link.dataset.transitionSetup) return;
            link.dataset.transitionSetup = 'true';
            link.addEventListener('click', handleLinkClick);
        });
    }

    // Handle Browser Back/Forward Button Cache (BFCache)
    window.addEventListener("pageshow", function (event) {
        const mainContent = document.getElementById("main-content");
        if (!mainContent) return;

        // Always remove fade-out class when page becomes visible
        mainContent.classList.remove("page-fade-out");

        if (event.persisted) {
            // Trigger Fade In animation if loaded from Back button cache
            mainContent.classList.add("page-fade-in");
            requestAnimationFrame(function () {
                requestAnimationFrame(function () {
                    mainContent.classList.add("page-fade-in-active");
                    
                    // Cleanup classes after animation
                    setTimeout(() => {
                        mainContent.classList.remove("page-fade-in", "page-fade-in-active");
                    }, 350);
                });
            });
        }
    });

    // ============================================================
    // EVENT LISTENERS
    // ============================================================

    if (document.readyState === 'complete' || document.readyState === 'interactive') {
        onDOMReady();
        setupPageTransitions();
    } else {
        document.addEventListener('DOMContentLoaded', function() {
            onDOMReady();
            setupPageTransitions();
        });
    }

    window.addEventListener('load', function() {
        setTimeout(hideLoader, 1000);
    });

    HP.init = init;
    HP.hideLoader = hideLoader;
    HP.isInitialized = function() { return isInitialized; };

})(window);