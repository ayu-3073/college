(function () {
    'use strict';

    const student = StudentAuth.getCurrentStudent();
    if (!student) {
        window.location.replace('student-login.html');
        return;
    }

    const form = document.getElementById('change-password-form');
    const message = document.querySelector('[data-message]');
    const currentPassword = document.getElementById('current-password');
    const newPassword = document.getElementById('new-password');

    StudentValidation.bindLiveValidation(form);
    StudentValidation.initPasswordToggles();

    form.addEventListener('submit', async function (event) {
        event.preventDefault();
        StudentValidation.showMessage(message, '', '');

        if (!StudentValidation.validateForm(form)) {
            StudentValidation.showMessage(message, 'Please correct the highlighted fields.', 'error');
            return;
        }

        if (currentPassword.value === newPassword.value) {
            StudentValidation.showMessage(message, 'Choose a new password different from your current password.', 'error');
            return;
        }

        try {
            if (!await StudentAuth.verifyPassword(currentPassword.value, student)) {
                StudentValidation.showMessage(message, 'Your current password is incorrect.', 'error');
                currentPassword.value = '';
                currentPassword.focus();
                return;
            }

            const passwordRecord = await StudentAuth.createPasswordRecord(newPassword.value);
            StudentAuth.updateStudent(student.email, passwordRecord);
            form.reset();
            StudentValidation.showMessage(message, 'Your demonstration password was changed successfully.', 'success');
        } catch (error) {
            StudentValidation.showMessage(
                message,
                error.message || 'Password could not be changed. Please try again.',
                'error'
            );
        }
    });
}());
