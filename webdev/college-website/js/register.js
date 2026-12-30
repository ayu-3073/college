(function () {
    'use strict';

    const form = document.getElementById('register-form');
    const message = document.querySelector('[data-message]');
    const passwordInput = document.getElementById('password');
    const strengthBar = document.getElementById('password-strength-bar');
    const strengthLabel = document.getElementById('password-strength-label');
    const nameInput = document.getElementById('full-name');

    StudentValidation.bindLiveValidation(form);
    StudentValidation.initPasswordToggles();

    nameInput.addEventListener('input', function () {
        document.querySelector('[data-character-count="full-name"]').textContent =
            String(nameInput.value.length);
    });

    function updatePasswordStrength() {
        const strength = StudentValidation.passwordStrength(passwordInput.value);
        const percentage = Math.round((strength.score / 5) * 100);
        strengthBar.style.width = percentage + '%';
        strengthBar.dataset.strength = strength.score >= 5 ? 'strong' :
            strength.score >= 3 ? 'medium' : 'weak';
        strengthLabel.textContent = passwordInput.value
            ? 'Password strength: ' + strength.label
            : 'Password strength: not entered';
    }

    passwordInput.addEventListener('input', updatePasswordStrength);

    form.addEventListener('submit', async function (event) {
        event.preventDefault();
        StudentValidation.showMessage(message, '', '');

        if (!StudentValidation.validateForm(form)) {
            StudentValidation.showMessage(message, 'Please correct the highlighted fields.', 'error');
            return;
        }

        const email = StudentAuth.normalizeEmail(document.getElementById('email').value);
        const rollNumber = StudentAuth.normalizeRollNumber(
            document.getElementById('roll-number').value
        );

        try {
            const duplicate = StudentAuth.findDuplicate(email, rollNumber);
            if (duplicate) {
                const duplicateField = StudentAuth.normalizeEmail(duplicate.email) === email
                    ? document.getElementById('email')
                    : document.getElementById('roll-number');
                const fieldMessage = duplicateField.id === 'email'
                    ? 'This email is already registered.'
                    : 'This roll number is already registered.';

                StudentValidation.validateField(duplicateField);
                duplicateField.closest('.student-field').querySelector('.field-error').textContent =
                    fieldMessage;
                duplicateField.setAttribute('aria-invalid', 'true');
                StudentValidation.showMessage(message, fieldMessage, 'error');
                duplicateField.focus();
                return;
            }

            const passwordRecord = await StudentAuth.createPasswordRecord(passwordInput.value);
            const student = {
                id: window.crypto.randomUUID
                    ? window.crypto.randomUUID()
                    : 'student-' + Date.now() + '-' + Math.random().toString(16).slice(2),
                fullName: nameInput.value.trim(),
                rollNumber: rollNumber,
                email: email,
                mobile: document.getElementById('mobile').value.trim(),
                branch: document.getElementById('branch').value,
                semester: document.getElementById('semester').value,
                gender: document.getElementById('gender').value,
                passwordSalt: passwordRecord.passwordSalt,
                passwordHash: passwordRecord.passwordHash,
                registeredAt: new Date().toISOString()
            };

            StudentAuth.addStudent(student);
            form.reset();
            updatePasswordStrength();
            document.querySelector('[data-character-count="full-name"]').textContent = '0';
            StudentValidation.showMessage(
                message,
                'Registration successful. Redirecting you to student login...',
                'success'
            );
            window.setTimeout(function () {
                window.location.assign('student-login.html?registered=1');
            }, 900);
        } catch (error) {
            StudentValidation.showMessage(
                message,
                error.message || 'Registration could not be completed. Please try again.',
                'error'
            );
        }
    });
}());
