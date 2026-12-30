(function () {
    'use strict';

    if (!StudentAuth.getCurrentStudent()) {
        window.location.replace('student-login.html');
    }
}());
