(function () {
    'use strict';

    const student = StudentAuth.getCurrentStudent();
    if (!student) {
        window.location.replace('student-login.html');
        return;
    }

    const form = document.getElementById('profile-form');
    const message = document.querySelector('[data-message]');
    const nameInput = document.getElementById('full-name');

    document.getElementById('roll-number').value = student.rollNumber;
    document.getElementById('email').value = student.email;
    nameInput.value = student.fullName;
    document.getElementById('mobile').value = student.mobile;
    document.getElementById('branch').value = student.branch;
    document.getElementById('semester').value = student.semester;
    document.getElementById('gender').value = student.gender;
    document.querySelector('[data-character-count="full-name"]').textContent =
        String(nameInput.value.length);

    nameInput.addEventListener('input', function () {
        document.querySelector('[data-character-count="full-name"]').textContent =
            String(nameInput.value.length);
    });
    StudentValidation.bindLiveValidation(form);

    form.addEventListener('submit', function (event) {
        event.preventDefault();
        StudentValidation.showMessage(message, '', '');

        if (!StudentValidation.validateForm(form)) {
            StudentValidation.showMessage(message, 'Please correct the highlighted fields.', 'error');
            return;
        }

        try {
            StudentAuth.updateStudent(student.email, {
                fullName: nameInput.value.trim(),
                mobile: document.getElementById('mobile').value.trim(),
                branch: document.getElementById('branch').value,
                semester: document.getElementById('semester').value,
                gender: document.getElementById('gender').value
            });
            StudentValidation.showMessage(message, 'Profile changes saved successfully.', 'success');
        } catch (error) {
            StudentValidation.showMessage(
                message,
                error.message || 'Profile changes could not be saved.',
                'error'
            );
        }
    });
}());
