(function () {
    'use strict';

    const THEME_KEY = 'gcet_theme_preference';

    function readTheme() {
        try {
            return localStorage.getItem(THEME_KEY) === 'dark' ? 'dark' : 'light';
        } catch (error) {
            return 'light';
        }
    }

    function applyTheme(theme) {
        const selectedTheme = theme === 'dark' ? 'dark' : 'light';
        document.documentElement.dataset.theme = selectedTheme;
        try {
            localStorage.setItem(THEME_KEY, selectedTheme);
        } catch (error) {
            // Theme still applies for this page when browser storage is unavailable.
        }

        document.querySelectorAll('[data-theme-toggle]').forEach(function (button) {
            const nextTheme = selectedTheme === 'dark' ? 'light' : 'dark';
            button.textContent = 'Switch to ' + nextTheme + ' theme';
            button.setAttribute('aria-label', 'Switch to ' + nextTheme + ' theme');
        });
    }

    function initialize() {
        applyTheme(readTheme());

        document.querySelectorAll('[data-theme-toggle]').forEach(function (button) {
            button.addEventListener('click', function () {
                const currentTheme = document.documentElement.dataset.theme;
                applyTheme(currentTheme === 'dark' ? 'light' : 'dark');
            });
        });
    }

    document.addEventListener('DOMContentLoaded', initialize);
}());
