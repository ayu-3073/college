(function () {
    'use strict';

    const form = document.getElementById('login-form');
    const identifierInput = document.getElementById('identifier');
    const passwordInput = document.getElementById('password');
    const message = document.querySelector('[data-message]');
    const attemptCount = document.querySelector('[data-attempt-count]');
    const rememberCheckbox = document.getElementById('remember-me');
    const params = new URLSearchParams(window.location.search);

    StudentValidation.bindLiveValidation(form);
    StudentValidation.initPasswordToggles();
    identifierInput.value = StudentAuth.getRememberedIdentifier();
    rememberCheckbox.checked = Boolean(identifierInput.value);
    attemptCount.textContent = String(StudentAuth.getFailedLoginAttempts());

    if (params.get('registered') === '1') {
        StudentValidation.showMessage(message, 'Registration complete. You can now sign in.', 'success');
    } else if (params.get('loggedout') === '1') {
        StudentValidation.showMessage(message, 'You have been logged out.', 'success');
    }

    form.addEventListener('submit', async function (event) {
        event.preventDefault();
        StudentValidation.showMessage(message, '', '');

        if (!StudentValidation.validateForm(form)) {
            StudentValidation.showMessage(message, 'Enter your email or roll number and password.', 'error');
            return;
        }

        const identifier = identifierInput.value.trim();
        if (identifier.indexOf('@') !== -1 && !StudentValidation.isEmail(identifier)) {
            StudentValidation.showMessage(message, 'Enter a valid email address or a roll number.', 'error');
            identifierInput.setAttribute('aria-invalid', 'true');
            return;
        }

        try {
            const student = StudentAuth.findStudent(identifier);
            const passwordMatches = student &&
                await StudentAuth.verifyPassword(passwordInput.value, student);

            if (!passwordMatches) {
                attemptCount.textContent = String(StudentAuth.recordFailedLogin());
                StudentValidation.showMessage(
                    message,
                    student
                        ? 'The password is incorrect.'
                        : 'No registered student account matches that email or roll number.',
                    'error'
                );
                passwordInput.value = '';
                passwordInput.focus();
                return;
            }

            StudentAuth.createSession(student, rememberCheckbox.checked, identifier);
            window.location.assign('dashboard.html');
        } catch (error) {
            StudentValidation.showMessage(
                message,
                error.message || 'Login could not be completed. Please try again.',
                'error'
            );
        }
    });
}());
