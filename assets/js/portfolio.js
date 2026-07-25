/**
 * ============================================================
 * HP_ART — Portfolio
 * Author: Hirusha Praveen
 * Description: Filtering, search, load more, grid rendering,
 * and empty state for the portfolio page.
 * Dependencies: utils.js
 * ============================================================
 */

(function(global) {
    'use strict';

    // ============================================================
    // DOM REFS
    // ============================================================
    const grid = document.getElementById('portfolioGrid');
    const filterButtons = document.querySelectorAll('.filter-btn');
    const searchInput = document.getElementById('searchInput');
    const searchClear = document.getElementById('searchClear');
    const emptyState = document.getElementById('portfolioEmpty');
    const resetBtn = document.getElementById('resetFilters');
    const loadMoreBtn = document.getElementById('loadMoreBtn');
    const loadInfo = document.getElementById('loadInfo');

    // ============================================================
    // STATE
    // ============================================================
    let allCards = [];
    let filteredCards = [];
    let currentFilter = 'all';
    let currentSearch = '';
    let itemsPerPage = 6;
    let currentPage = 1;
    let isReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let renderTimeout = null;

    // ============================================================
    // PRIVATE FUNCTIONS
    // ============================================================

    /**
     * Initialize the card data from DOM
     */
    function initCards() {
        if (!grid) return;
        allCards = Array.from(grid.querySelectorAll('.portfolio-card, .project-card'));
        filteredCards = [...allCards];
    }

    /**
     * Filter and search cards
     */
    function applyFilters() {
        const filter = currentFilter;
        const search = currentSearch.toLowerCase().trim();

        filteredCards = allCards.filter(function(card) {
            // Category filter
            const categories = card.getAttribute('data-categories') || '';
            const categoriesList = categories.split(' ');
            const matchesFilter = filter === 'all' || categoriesList.includes(filter);

            // Search filter (title + data-search)
            const title = card.getAttribute('data-title') || '';
            const searchData = card.getAttribute('data-search') || '';
            const matchesSearch = !search ||
                title.toLowerCase().includes(search) ||
                searchData.toLowerCase().includes(search);

            return matchesFilter && matchesSearch;
        });

        // Reset page
        currentPage = 1;

        // Render
        renderGrid();

        // Update filter counts
        updateFilterCounts();

        // Update empty state
        updateEmptyState();

        // Update load more state
        updateLoadMoreState();
    }

    /**
     * Render the grid with current page
     */
    function renderGrid() {
        if (!grid) return;

        const start = 0;
        const end = currentPage * itemsPerPage;
        const itemsToShow = filteredCards.slice(start, end);

        // Hide all cards first
        allCards.forEach(function(card) {
            card.style.display = 'none';
            card.style.opacity = '0';
        });

        // Show only the ones that should be visible
        itemsToShow.forEach(function(card, index) {
            card.style.display = 'flex';
            // Stagger reveal for newly shown cards
            if (!isReducedMotion) {
                setTimeout(function() {
                    card.style.opacity = '1';
                }, index * 50);
            } else {
                card.style.opacity = '1';
            }
        });

        // Trigger lazy loading for newly visible images
        const visibleImages = itemsToShow.flatMap(function(card) {
            return Array.from(card.querySelectorAll('img[data-src]'));
        });

        if ('IntersectionObserver' in window) {
            const imageObserver = new IntersectionObserver(function(entries) {
                entries.forEach(function(entry) {
                    if (entry.isIntersecting) {
                        const img = entry.target;
                        const src = img.getAttribute('data-src');
                        if (src) {
                            img.setAttribute('src', src);
                            img.removeAttribute('data-src');
                        }
                        imageObserver.unobserve(img);
                    }
                });
            }, {
                rootMargin: '0px 0px 200px 0px',
                threshold: 0.01
            });

            visibleImages.forEach(function(img) {
                imageObserver.observe(img);
            });
        } else {
            // Fallback: load all images immediately
            visibleImages.forEach(function(img) {
                const src = img.getAttribute('data-src');
                if (src) {
                    img.setAttribute('src', src);
                    img.removeAttribute('data-src');
                }
            });
        }
    }

    /**
     * Update filter button counts
     */
    function updateFilterCounts() {
        filterButtons.forEach(function(btn) {
            const filter = btn.getAttribute('data-filter');
            let count;
            if (filter === 'all') {
                count = allCards.length;
            } else {
                count = allCards.filter(function(card) {
                    const categories = card.getAttribute('data-categories') || '';
                    return categories.split(' ').includes(filter);
                }).length;
            }
            const badge = btn.querySelector('.count');
            if (badge) {
                badge.textContent = count;
            }

            // Update active state
            const isActive = filter === currentFilter;
            btn.classList.toggle('filter-btn--active', isActive);
            btn.setAttribute('aria-selected', isActive ? 'true' : 'false');
        });
    }

    /**
     * Update empty state visibility
     */
    function updateEmptyState() {
        if (!emptyState) return;
        if (filteredCards.length === 0) {
            emptyState.classList.add('portfolio-empty--visible');
            emptyState.setAttribute('role', 'status');
            emptyState.setAttribute('aria-live', 'polite');
            // Focus the reset button for keyboard users
            const resetBtnEl = emptyState.querySelector('.portfolio-empty__reset');
            if (resetBtnEl && document.activeElement !== resetBtnEl) {
                setTimeout(function() {
                    resetBtnEl.focus();
                }, 100);
            }
        } else {
            emptyState.classList.remove('portfolio-empty--visible');
            emptyState.removeAttribute('role');
        }
    }

    /**
     * Update load more button state
     */
    function updateLoadMoreState() {
        if (!loadMoreBtn || !loadInfo) return;

        const totalVisible = currentPage * itemsPerPage;
        const hasMore = totalVisible < filteredCards.length;

        if (filteredCards.length <= itemsPerPage) {
            loadMoreBtn.style.display = 'none';
            loadInfo.textContent = 'Showing ' + filteredCards.length + ' of ' + filteredCards.length + ' projects';
            return;
        }

        loadMoreBtn.style.display = 'inline-flex';
        const showing = Math.min(totalVisible, filteredCards.length);
        loadInfo.textContent = 'Showing ' + showing + ' of ' + filteredCards.length + ' projects';

        if (!hasMore) {
            loadMoreBtn.classList.add('btn--disabled');
            loadMoreBtn.innerHTML = '<i class="fa-regular fa-check" aria-hidden="true"></i> All Loaded';
        } else {
            loadMoreBtn.classList.remove('btn--disabled');
            loadMoreBtn.innerHTML = '<i class="fa-regular fa-plus" aria-hidden="true"></i> Load More';
        }
    }

    /**
     * Load more items
     */
    function loadMore() {
        const totalVisible = currentPage * itemsPerPage;
        if (totalVisible >= filteredCards.length) return;

        currentPage++;
        renderGrid();
        updateLoadMoreState();

        // Scroll down a bit to show new content
        const lastCard = document.querySelector('.portfolio-card:not([style*="display: none"]), .project-card:not([style*="display: none"])');
        if (lastCard) {
            setTimeout(function() {
                lastCard.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
            }, 100);
        }
    }

    /**
     * Reset all filters and search
     */
    function resetAll() {
        currentFilter = 'all';
        currentSearch = '';
        if (searchInput) {
            searchInput.value = '';
        }
        if (searchClear) {
            searchClear.classList.remove('portfolio-search__clear--visible');
        }
        applyFilters();

        // Announce to screen readers
        const status = document.createElement('div');
        status.setAttribute('role', 'status');
        status.setAttribute('aria-live', 'polite');
        status.style.position = 'absolute';
        status.style.width = '1px';
        status.style.height = '1px';
        status.style.padding = '0';
        status.style.margin = '-1px';
        status.style.overflow = 'hidden';
        status.style.clip = 'rect(0,0,0,0)';
        status.style.border = '0';
        status.textContent = 'All filters and search reset. Showing all projects.';
        document.body.appendChild(status);
        setTimeout(function() {
            document.body.removeChild(status);
        }, 3000);
    }

    /**
     * Handle filter button click
     * @param {Event} event - Click event
     */
    function handleFilterClick(event) {
        const btn = event.currentTarget;
        const filter = btn.getAttribute('data-filter');
        if (filter !== currentFilter) {
            currentFilter = filter;
            applyFilters();
        }
    }

    /**
     * Handle search input
     * @param {Event} event - Input event
     */
    function handleSearchInput(event) {
        const value = event.currentTarget.value;
        currentSearch = value;
        if (searchClear) {
            searchClear.classList.toggle('portfolio-search__clear--visible', value.length > 0);
        }
        applyFilters();
    }

    /**
     * Handle search clear
     */
    function handleSearchClear() {
        if (searchInput) {
            searchInput.value = '';
            currentSearch = '';
            if (searchClear) {
                searchClear.classList.remove('portfolio-search__clear--visible');
            }
            applyFilters();
            searchInput.focus();
        }
    }

    /**
     * Handle load more click
     */
    function handleLoadMore() {
        loadMore();
    }

    /**
     * Handle reset button click
     */
    function handleResetClick() {
        resetAll();
    }

    /**
     * Handle keyboard navigation between filters (arrow keys)
     * @param {KeyboardEvent} event - Keyboard event
     */
    function handleFilterKeydown(event) {
        const target = event.target;
        if (!target.classList || !target.classList.contains('filter-btn')) return;

        const buttons = Array.from(filterButtons);
        const index = buttons.indexOf(target);
        if (index === -1) return;

        let newIndex = -1;
        if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
            event.preventDefault();
            newIndex = (index + 1) % buttons.length;
        } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
            event.preventDefault();
            newIndex = (index - 1 + buttons.length) % buttons.length;
        }

        if (newIndex !== -1) {
            buttons[newIndex].focus();
            buttons[newIndex].click();
        }
    }

    /**
     * Initialize lazy loading for images (called after render)
     */
    function initLazyLoading() {
        const images = document.querySelectorAll('.portfolio-card__image[data-src], .project-card__image[data-src]');
        if ('IntersectionObserver' in window) {
            const observer = new IntersectionObserver(function(entries) {
                entries.forEach(function(entry) {
                    if (entry.isIntersecting) {
                        const img = entry.target;
                        const src = img.getAttribute('data-src');
                        if (src) {
                            img.setAttribute('src', src);
                            img.removeAttribute('data-src');
                        }
                        observer.unobserve(img);
                    }
                });
            }, {
                rootMargin: '0px 0px 200px 0px',
                threshold: 0.01
            });
            images.forEach(function(img) {
                observer.observe(img);
            });
        } else {
            images.forEach(function(img) {
                const src = img.getAttribute('data-src');
                if (src) {
                    img.setAttribute('src', src);
                    img.removeAttribute('data-src');
                }
            });
        }
    }

    /**
     * Handle reduced motion preference change
     */
    function handleReducedMotionChange(event) {
        isReducedMotion = event.matches;
        // Re-render to apply staggered reveals
        renderGrid();
    }

    // ============================================================
    // PUBLIC API
    // ============================================================

    const Portfolio = {

        /**
         * Initialize the portfolio module
         */
        init: function() {
            // Check if portfolio exists
            if (!grid) {
                console.warn('⚠️ Portfolio: No grid found.');
                return;
            }

            // Initialize card data
            initCards();

            // Set initial state
            if (searchClear) {
                searchClear.classList.remove('portfolio-search__clear--visible');
            }

            // Event listeners
            filterButtons.forEach(function(btn) {
                btn.addEventListener('click', handleFilterClick);
                btn.addEventListener('keydown', handleFilterKeydown);
            });

            if (searchInput) {
                searchInput.addEventListener('input', handleSearchInput);
                searchInput.addEventListener('keydown', function(e) {
                    if (e.key === 'Escape') {
                        handleSearchClear();
                        this.blur();
                    }
                });
            }

            if (searchClear) {
                searchClear.addEventListener('click', handleSearchClear);
            }

            if (loadMoreBtn) {
                loadMoreBtn.addEventListener('click', handleLoadMore);
            }

            if (resetBtn) {
                resetBtn.addEventListener('click', handleResetClick);
                resetBtn.addEventListener('keydown', function(e) {
                    if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        this.click();
                    }
                });
            }

            // Reduced motion preference
            const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
            motionQuery.addEventListener('change', handleReducedMotionChange);

            // Apply initial filter
            applyFilters();

            // Lazy loading for images
            initLazyLoading();

            console.log('✅ Portfolio initialized. ' + allCards.length + ' cards.');
        },

        /**
         * Filter the portfolio
         * @param {string} category - Category to filter by
         */
        filter: function(category) {
            const btn = document.querySelector('.filter-btn[data-filter="' + category + '"]');
            if (btn) btn.click();
        },

        /**
         * Search the portfolio
         * @param {string} query - Search query
         */
        search: function(query) {
            if (searchInput) {
                searchInput.value = query;
                currentSearch = query;
                if (searchClear) {
                    searchClear.classList.toggle('portfolio-search__clear--visible', query.length > 0);
                }
                applyFilters();
            }
        },

        /**
         * Reset all filters and search
         */
        reset: function() {
            resetAll();
        },

        /**
         * Load more items
         */
        loadMore: function() {
            loadMore();
        },

        /**
         * Get the current filtered card count
         * @returns {number} Number of visible cards
         */
        getVisibleCount: function() {
            return filteredCards.length;
        },

        /**
         * Get the total card count
         * @returns {number} Total cards
         */
        getTotalCount: function() {
            return allCards.length;
        },

        /**
         * Destroy the portfolio module (cleanup)
         */
        destroy: function() {
            filterButtons.forEach(function(btn) {
                btn.removeEventListener('click', handleFilterClick);
                btn.removeEventListener('keydown', handleFilterKeydown);
            });

            if (searchInput) {
                searchInput.removeEventListener('input', handleSearchInput);
            }

            if (searchClear) {
                searchClear.removeEventListener('click', handleSearchClear);
            }

            if (loadMoreBtn) {
                loadMoreBtn.removeEventListener('click', handleLoadMore);
            }

            if (resetBtn) {
                resetBtn.removeEventListener('click', handleResetClick);
            }

            const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
            motionQuery.removeEventListener('change', handleReducedMotionChange);

            if (renderTimeout) {
                clearTimeout(renderTimeout);
                renderTimeout = null;
            }

            console.log('🔄 Portfolio destroyed.');
        }
    };

    // ============================================================
    // EXPOSE TO GLOBAL
    // ============================================================
    if (typeof global.HP === 'undefined') {
        global.HP = {};
    }
    global.HP.Portfolio = Portfolio;

})(window);