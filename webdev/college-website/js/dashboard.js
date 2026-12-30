(function () {
    'use strict';

    const student = StudentAuth.getCurrentStudent();
    if (!student) {
        window.location.replace('student-login.html');
        return;
    }

    const branchNames = {
        CSE: 'Computer Science Engineering',
        ECE: 'Electronics and Communication Engineering',
        EE: 'Electrical Engineering',
        Civil: 'Civil Engineering',
        Mechanical: 'Mechanical Engineering'
    };
    const semesterNames = {
        '1': '1st Semester',
        '2': '2nd Semester',
        '3': '3rd Semester',
        '4': '4th Semester',
        '5': '5th Semester',
        '6': '6th Semester',
        '7': '7th Semester',
        '8': '8th Semester'
    };
    const branch = branchNames[student.branch] || student.branch;
    const semester = semesterNames[student.semester] || student.semester;

    document.getElementById('student-name').textContent = student.fullName;
    document.getElementById('student-branch').textContent = student.branch;
    document.getElementById('student-roll').textContent = student.rollNumber;
    document.getElementById('overview-branch').textContent = student.branch;
    document.getElementById('overview-semester').textContent = semester;
    document.getElementById('overview-roll').textContent = student.rollNumber;
    document.getElementById('detail-name').textContent = student.fullName;
    document.getElementById('detail-roll').textContent = student.rollNumber;
    document.getElementById('detail-email').textContent = student.email;
    document.getElementById('detail-mobile').textContent = student.mobile;
    document.getElementById('detail-branch').textContent = branch;
    document.getElementById('detail-semester').textContent = semester;
    document.getElementById('detail-gender').textContent = student.gender;
    document.getElementById('welcome-message').textContent =
        'Welcome to your GCET Jammu student portal, ' + student.fullName + '.';

    document.querySelector('[data-logout]').addEventListener('click', function () {
        StudentAuth.clearSession();
        window.location.assign('student-login.html?loggedout=1');
    });
}());
