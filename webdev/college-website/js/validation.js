(function () {
    'use strict';

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const indianMobilePattern = /^[6-9][0-9]{9}$/;

    function isEmail(value) {
        return emailPattern.test(String(value || '').trim());
    }

    function isIndianMobile(value) {
        return indianMobilePattern.test(String(value || '').trim());
    }

    function passwordStrength(password) {
        const value = String(password || '');
        const checks = [
            value.length >= 8,
            /[a-z]/.test(value),
            /[A-Z]/.test(value),
            /[0-9]/.test(value),
            /[^A-Za-z0-9]/.test(value)
        ];
        const score = checks.filter(Boolean).length;
        let label = 'Very weak';

        if (score >= 5) {
            label = 'Strong';
        } else if (score >= 4) {
            label = 'Good';
        } else if (score >= 3) {
            label = 'Fair';
        } else if (score >= 2) {
            label = 'Weak';
        }

        return {
            score: score,
            label: label,
            isStrong: score === 5
        };
    }

    function fieldError(input) {
        const value = input.value.trim();

        if (input.required && value === '') {
            return 'This field is required.';
        }

        if (value === '') {
            return '';
        }

        switch (input.dataset.validation) {
            case 'name':
                return value.length >= 2 && value.length <= 100
                    ? ''
                    : 'Enter a name between 2 and 100 characters.';
            case 'roll':
                return /^[A-Za-z0-9][A-Za-z0-9/-]{1,29}$/.test(value)
                    ? ''
                    : 'Use 2 to 30 letters, numbers, hyphens, or slashes for the roll number.';
            case 'email':
                return isEmail(value) ? '' : 'Enter a valid email address.';
            case 'mobile':
                return isIndianMobile(value)
                    ? ''
                    : 'Enter a 10-digit Indian mobile number starting with 6, 7, 8, or 9.';
            case 'choice':
                return Array.from(input.options).some(function (option) {
                    return option.value !== '' && option.value === input.value;
                })
                    ? ''
                    : 'Choose one of the listed options.';
            case 'strong-password':
                return passwordStrength(value).isStrong
                    ? ''
                    : 'Use at least 8 characters with uppercase, lowercase, a number, and a symbol.';
            default:
                break;
        }

        if (input.dataset.match) {
            const otherInput = document.getElementById(input.dataset.match);
            if (otherInput && value !== otherInput.value) {
                return 'The passwords do not match.';
            }
        }

        return '';
    }

    function validateField(input) {
        const error = fieldError(input);
        const group = input.closest('.student-field');
        const errorElement = group ? group.querySelector('.field-error') : null;

        input.setAttribute('aria-invalid', error ? 'true' : 'false');
        if (errorElement) {
            errorElement.textContent = error;
        }
        return error === '';
    }

    function bindLiveValidation(form) {
        form.querySelectorAll('input, select, textarea').forEach(function (input) {
            if (input.type === 'hidden' || input.type === 'submit' || input.type === 'button') {
                return;
            }

            input.addEventListener('input', function () {
                validateField(input);
            });
            input.addEventListener('change', function () {
                validateField(input);
            });
            input.addEventListener('blur', function () {
                validateField(input);
            });
            input.addEventListener('input', function () {
                if (input.id) {
                    form.querySelectorAll('[data-match="' + input.id + '"]').forEach(validateField);
                }
            });
        });
    }

    function validateForm(form) {
        let valid = true;
        form.querySelectorAll('input, select, textarea').forEach(function (input) {
            if (input.type === 'hidden' || input.type === 'submit' || input.type === 'button') {
                return;
            }

            if (!validateField(input)) {
                valid = false;
            }
        });
        return valid;
    }

    function showMessage(element, message, type) {
        element.textContent = message;
        element.className = 'status-message ' + (type || 'info');
        element.hidden = !message;
        element.setAttribute('role', type === 'error' ? 'alert' : 'status');
    }

    function initPasswordToggles(root) {
        (root || document).querySelectorAll('[data-toggle-password]').forEach(function (button) {
            button.addEventListener('click', function () {
                const input = document.getElementById(button.dataset.togglePassword);
                if (!input) {
                    return;
                }

                const showPassword = input.type === 'password';
                input.type = showPassword ? 'text' : 'password';
                button.textContent = showPassword ? 'Hide' : 'Show';
                button.setAttribute('aria-pressed', showPassword ? 'true' : 'false');
            });
        });
    }

    window.StudentValidation = {
        bindLiveValidation: bindLiveValidation,
        initPasswordToggles: initPasswordToggles,
        isEmail: isEmail,
        isIndianMobile: isIndianMobile,
        passwordStrength: passwordStrength,
        showMessage: showMessage,
        validateField: validateField,
        validateForm: validateForm
    };
}());
