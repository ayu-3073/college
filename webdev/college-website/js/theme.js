(function () {
    'use strict';

    const THEME_KEY = 'gcet_theme_preference';

    function applyTheme(theme) {
        const selectedTheme = theme === 'dark' ? 'dark' : 'light';
        document.documentElement.dataset.theme = selectedTheme;
        localStorage.setItem(THEME_KEY, selectedTheme);

        document.querySelectorAll('[data-theme-toggle]').forEach(function (button) {
            const nextTheme = selectedTheme === 'dark' ? 'light' : 'dark';
            button.textContent = 'Switch to ' + nextTheme + ' theme';
            button.setAttribute('aria-label', 'Switch to ' + nextTheme + ' theme');
        });
    }

    function initialize() {
        applyTheme(localStorage.getItem(THEME_KEY) || 'light');

        document.querySelectorAll('[data-theme-toggle]').forEach(function (button) {
            button.addEventListener('click', function () {
                const currentTheme = document.documentElement.dataset.theme;
                applyTheme(currentTheme === 'dark' ? 'light' : 'dark');
            });
        });
    }

    document.addEventListener('DOMContentLoaded', initialize);
}());
