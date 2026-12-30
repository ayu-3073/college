(function () {
    'use strict';

    const form = document.getElementById('forgot-password-form');
    const emailInput = document.getElementById('email');
    const newPassword = document.getElementById('new-password');
    const message = document.querySelector('[data-message]');

    StudentValidation.bindLiveValidation(form);
    StudentValidation.initPasswordToggles();

    form.addEventListener('submit', async function (event) {
        event.preventDefault();
        StudentValidation.showMessage(message, '', '');

        if (!StudentValidation.validateForm(form)) {
            StudentValidation.showMessage(message, 'Please correct the highlighted fields.', 'error');
            return;
        }

        const confirmPassword = document.getElementById('confirm-password').value;
        if (newPassword.value !== confirmPassword) {
            StudentValidation.showMessage(message, 'The new passwords do not match.', 'error');
            return;
        }

        try {
            const email = StudentAuth.normalizeEmail(emailInput.value);
            const student = StudentAuth.findStudent(email);
            if (!student) {
                StudentValidation.showMessage(
                    message,
                    'No demonstration account is registered with that email address.',
                    'error'
                );
                return;
            }

            const passwordRecord = await StudentAuth.createPasswordRecord(newPassword.value);
            StudentAuth.updateStudent(email, passwordRecord);
            form.reset();
            StudentValidation.showMessage(
                message,
                'Demonstration password reset successfully. No email was sent.',
                'success'
            );
        } catch (error) {
            StudentValidation.showMessage(
                message,
                error.message || 'Password reset could not be completed. Please try again.',
                'error'
            );
        }
    });
}());
