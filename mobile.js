/**
 * ANIMEPEDIA MOBILE - УЛУЧШЕННЫЙ JS
 * Стандарты: WCAG 2.2, Mobile UX, Thumb Zone
 * Функции: навигация, фильтры, избранное, toast, доступность
 */

(function() {
    'use strict';

    // ========== DOM ЭЛЕМЕНТЫ ==========
    const $ = (selector, root = document) => root.querySelector(selector);
    const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

    // ========== ТЕКУЩАЯ СТРАНИЦА ==========
    const currentPage = decodeURIComponent(window.location.pathname.split('/').pop() || 'Главная страница.html');

    // ========== КАРТА НАВИГАЦИИ ==========
    const navMap = {
        home: ['Главная страница.html', 'index.html'],
        catalog: ['Каталог аниме.html', 'Каталог манги.html', 'Аниме Карточка.html', 'Карточка манги.html'],
        people: ['Каталог персонажей.html', 'Карточка персонажа.html'],
        news: ['Новости.html'],
        menu: ['О проекте.html', 'Каталог Форума.html', 'Статья Wiki.html', 'Каталог студий.html', 'Каталог Сейю.html']
    };

    function getCurrentNav() {
        for (const [key, pages] of Object.entries(navMap)) {
            if (pages.includes(currentPage)) return key;
        }
        return 'home';
    }

    // ========== АКТИВНАЯ НАВИГАЦИЯ ==========
    function setActiveNav() {
        const currentNav = getCurrentNav();
        $$('.nav-item').forEach(item => {
            const navKey = item.dataset.nav;
            if (navKey === currentNav) {
                item.classList.add('is-active');
                item.setAttribute('aria-current', 'page');
            } else {
                item.classList.remove('is-active');
                item.removeAttribute('aria-current');
            }
        });
    }

    // ========== TOAST УВЕДОМЛЕНИЯ ==========
    let toastTimer = null;
    function showToast(message, duration = 2500) {
        let toast = $('#toast');
        if (!toast) {
            toast = document.createElement('div');
            toast.id = 'toast';
            toast.className = 'toast';
            toast.setAttribute('role', 'status');
            toast.setAttribute('aria-live', 'polite');
            document.body.appendChild(toast);
        }
        toast.textContent = message;
        toast.classList.add('is-visible');
        if (toastTimer) clearTimeout(toastTimer);
        toastTimer = setTimeout(() => {
            toast.classList.remove('is-visible');
        }, duration);
    }

    // ========== ИЗБРАННОЕ (LocalStorage) ==========
    function initFavorites() {
        let favorites = {};
        try {
            favorites = JSON.parse(localStorage.getItem('animepedia_favorites') || '{}');
        } catch(e) {}
        $$('[data-favorite]').forEach(btn => {
            const id = btn.dataset.favoriteId || btn.closest('[data-id]')?.dataset.id || btn.textContent.trim();
            if (favorites[id]) {
                btn.classList.add('is-active');
                btn.innerHTML = '❤️';
            } else {
                btn.innerHTML = '♡';
            }
        });
    }

    function toggleFavorite(btn) {
        const id = btn.dataset.favoriteId || btn.closest('[data-id]')?.dataset.id || Date.now().toString();
        let favorites = {};
        try {
            favorites = JSON.parse(localStorage.getItem('animepedia_favorites') || '{}');
        } catch(e) {}
        if (favorites[id]) {
            delete favorites[id];
            btn.classList.remove('is-active');
            btn.innerHTML = '♡';
            showToast('🗑 Удалено из избранного');
        } else {
            favorites[id] = {
                title: btn.closest('.card')?.querySelector('.card-title')?.textContent || 'Элемент',
                added: Date.now()
            };
            btn.classList.add('is-active');
            btn.innerHTML = '❤️';
            showToast('❤️ Добавлено в избранное');
        }
        localStorage.setItem('animepedia_favorites', JSON.stringify(favorites));
    }

    // ========== ПОИСК И ФИЛЬТРАЦИЯ ==========
    function setupSearchAndFilters() {
        // Поиск
        const searchForms = $$('[data-search-form]');
        searchForms.forEach(form => {
            const input = $('input[type="search"]', form);
            if (!input) return;
            const searchableCards = $$('[data-search]');
            form.addEventListener('submit', (e) => {
                e.preventDefault();
                const query = input.value.trim().toLowerCase();
                if (!searchableCards.length) {
                    showToast(`🔍 Ищем: "${query}"`);
                    return;
                }
                let visible = 0;
                searchableCards.forEach(card => {
                    const searchText = (card.dataset.search || '').toLowerCase();
                    const match = query === '' || searchText.includes(query);
                    card.style.display = match ? '' : 'none';
                    if (match) visible++;
                });
                showToast(query ? `✅ Найдено: ${visible}` : `📋 Все элементы (${visible})`);
            });
        });

        // Фильтры (чипсы)
        const filterGroups = $$('[data-filter-group]');
        filterGroups.forEach(group => {
            const targetSelector = group.dataset.filterGroup;
            const targets = $$(targetSelector);
            if (!targets.length) return;
            const chips = $$('[data-filter]', group);
            chips.forEach(chip => {
                chip.addEventListener('click', () => {
                    const filter = chip.dataset.filter;
                    chips.forEach(c => c.classList.remove('is-active'));
                    chip.classList.add('is-active');
                    let visibleCount = 0;
                    targets.forEach(target => {
                        const kind = target.dataset.kind;
                        if (filter === 'all' || kind === filter) {
                            target.style.display = '';
                            visibleCount++;
                        } else {
                            target.style.display = 'none';
                        }
                    });
                    showToast(`🏷️ ${chip.textContent.trim()}: ${visibleCount}`);
                });
            });
        });
    }

    // ========== ДОСТУПНОСТЬ ==========
    function setupAccessibility() {
        // Skip link
        const main = $('#mainContent') || $('main');
        if (main && !$('.skip-link')) {
            const skip = document.createElement('a');
            skip.className = 'skip-link';
            skip.href = `#${main.id || 'mainContent'}`;
            skip.textContent = 'Перейти к контенту';
            document.body.prepend(skip);
        }
        // Alt для изображений
        $$('img:not([alt])').forEach(img => {
            const name = img.src.split('/').pop().split('.')[0] || 'изображение';
            img.alt = name.replace(/[_-]/g, ' ');
        });
        // Aria-label для кнопок без текста
        $$('button:not([aria-label]):not([aria-labelledby])').forEach(btn => {
            const icon = btn.textContent.trim();
            if (icon === '🔍') btn.setAttribute('aria-label', 'Поиск');
            else if (icon === '♡' || icon === '❤️') btn.setAttribute('aria-label', 'Избранное');
            else if (icon === '←') btn.setAttribute('aria-label', 'Назад');
            else if (icon === '☰') btn.setAttribute('aria-label', 'Меню');
            else if (icon === '↗') btn.setAttribute('aria-label', 'Поделиться');
            else if (icon === '＋') btn.setAttribute('aria-label', 'Создать');
        });
    }

    // ========== НАСТРОЙКИ (крупный текст) ==========
    function setupSettings() {
        const largeToggle = $('#largeTextToggle');
        const saved = localStorage.getItem('animepedia_large_text') === '1';
        if (saved) document.body.classList.add('a11y-large-text');
        if (largeToggle) {
            largeToggle.checked = saved;
            largeToggle.addEventListener('change', () => {
                const enabled = largeToggle.checked;
                document.body.classList.toggle('a11y-large-text', enabled);
                localStorage.setItem('animepedia_large_text', enabled ? '1' : '0');
                showToast(enabled ? '🔤 Крупный текст включён' : '🔤 Крупный текст выключён');
            });
        }
        // Высокий контраст (опционально)
        const contrastToggle = $('#contrastToggle');
        const contrastSaved = localStorage.getItem('animepedia_contrast') === '1';
        if (contrastSaved) document.body.classList.add('a11y-high-contrast');
        if (contrastToggle) {
            contrastToggle.checked = contrastSaved;
            contrastToggle.addEventListener('change', () => {
                const enabled = contrastToggle.checked;
                document.body.classList.toggle('a11y-high-contrast', enabled);
                localStorage.setItem('animepedia_contrast', enabled ? '1' : '0');
                showToast(enabled ? '🌓 Высокий контраст включён' : '🌓 Высокий контраст выключён');
            });
        }
    }

    // ========== ОБРАБОТЧИКИ СОБЫТИЙ (делегирование) ==========
    function setupEventDelegation() {
        document.addEventListener('click', (e) => {
            // Избранное
            const favBtn = e.target.closest('[data-favorite]');
            if (favBtn) {
                e.preventDefault();
                toggleFavorite(favBtn);
                return;
            }
            // Toast по data-toast
            const toastBtn = e.target.closest('[data-toast]');
            if (toastBtn) {
                e.preventDefault();
                const msg = toastBtn.dataset.toast || '🔔 Уведомление';
                showToast(msg);
                return;
            }
            // Подтверждение
            const confirmBtn = e.target.closest('[data-confirm]');
            if (confirmBtn) {
                const msg = confirmBtn.dataset.confirm || 'Вы уверены?';
                if (!confirm(msg)) e.preventDefault();
                return;
            }
        });
    }

    // ========== ЖЕСТЫ ДЛЯ ВОЗВРАТА (swipe назад) ==========
    function setupSwipeBack() {
        let touchStartX = 0;
        document.addEventListener('touchstart', (e) => {
            touchStartX = e.changedTouches[0].screenX;
        });
        document.addEventListener('touchend', (e) => {
            const touchEndX = e.changedTouches[0].screenX;
            const diff = touchEndX - touchStartX;
            if (diff > 80 && window.history.length > 1) {
                window.history.back();
                showToast('👈 Свайп назад');
            }
        });
    }

    // ========== ИНИЦИАЛИЗАЦИЯ ==========
    function init() {
        setActiveNav();
        initFavorites();
        setupSearchAndFilters();
        setupAccessibility();
        setupSettings();
        setupEventDelegation();
        setupSwipeBack();
        console.log('Animepedia Mobile — готово!');
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();