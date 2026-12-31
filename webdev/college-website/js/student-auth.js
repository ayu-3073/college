(function () {
    'use strict';

    const STUDENTS_KEY = 'gcet_demo_students';
    const SESSION_KEY = 'gcet_student_session';
    const REMEMBER_KEY = 'gcet_student_remembered_identifier';
    const ATTEMPTS_KEY = 'gcet_student_failed_login_attempts';
    const PBKDF2_ITERATIONS = 120000;

    function readStorage(storage, key) {
        try {
            return storage.getItem(key);
        } catch (error) {
            throw new Error('Browser storage is unavailable. Enable site storage and try again.');
        }
    }

    function writeStorage(storage, key, value) {
        try {
            storage.setItem(key, value);
        } catch (error) {
            throw new Error('Browser storage is unavailable or full. Your changes were not saved.');
        }
    }

    function normalizeEmail(email) {
        return String(email || '').trim().toLowerCase();
    }

    function normalizeRollNumber(rollNumber) {
        return String(rollNumber || '').trim().toUpperCase();
    }

    function getStudents() {
        const savedStudents = readStorage(localStorage, STUDENTS_KEY);

        if (savedStudents === null) {
            return [];
        }

        let students;
        try {
            students = JSON.parse(savedStudents);
        } catch (error) {
            throw new Error('Saved student data could not be read. Clear the classroom demo data and register again.');
        }

        if (!Array.isArray(students) || students.some(function (student) {
            return !student || typeof student !== 'object' ||
                typeof student.email !== 'string' || typeof student.rollNumber !== 'string';
        })) {
            throw new Error('Saved student data is not in the expected format.');
        }

        return students;
    }

    function saveStudents(students) {
        writeStorage(localStorage, STUDENTS_KEY, JSON.stringify(students));
    }

    function findStudent(identifier) {
        const value = String(identifier || '').trim();
        const students = getStudents();

        if (value.indexOf('@') !== -1) {
            const email = normalizeEmail(value);
            return students.find(function (student) {
                return normalizeEmail(student.email) === email;
            }) || null;
        }

        const rollNumber = normalizeRollNumber(value);
        return students.find(function (student) {
            return normalizeRollNumber(student.rollNumber) === rollNumber;
        }) || null;
    }

    function findDuplicate(email, rollNumber, excludedEmail) {
        const normalizedEmail = normalizeEmail(email);
        const normalizedRollNumber = normalizeRollNumber(rollNumber);
        const excluded = normalizeEmail(excludedEmail);

        return getStudents().find(function (student) {
            if (excluded && normalizeEmail(student.email) === excluded) {
                return false;
            }

            return normalizeEmail(student.email) === normalizedEmail ||
                normalizeRollNumber(student.rollNumber) === normalizedRollNumber;
        }) || null;
    }

    function bytesToBase64(bytes) {
        let binary = '';
        bytes.forEach(function (byte) {
            binary += String.fromCharCode(byte);
        });
        return btoa(binary);
    }

    function base64ToBytes(value) {
        return Uint8Array.from(atob(value), function (character) {
            return character.charCodeAt(0);
        });
    }

    async function derivePasswordHash(password, salt) {
        if (!window.crypto || !window.crypto.subtle) {
            throw new Error('Password protection requires a secure local origin such as http://localhost.');
        }

        const keyMaterial = await window.crypto.subtle.importKey(
            'raw',
            new TextEncoder().encode(password),
            'PBKDF2',
            false,
            ['deriveBits']
        );
        const derivedBits = await window.crypto.subtle.deriveBits({
            name: 'PBKDF2',
            salt: salt,
            iterations: PBKDF2_ITERATIONS,
            hash: 'SHA-256'
        }, keyMaterial, 256);

        return bytesToBase64(new Uint8Array(derivedBits));
    }

    async function createPasswordRecord(password) {
        const salt = window.crypto.getRandomValues(new Uint8Array(16));
        return {
            passwordSalt: bytesToBase64(salt),
            passwordHash: await derivePasswordHash(password, salt)
        };
    }

    async function verifyPassword(password, student) {
        if (!student || !student.passwordSalt || !student.passwordHash) {
            return false;
        }

        const calculatedHash = await derivePasswordHash(
            password,
            base64ToBytes(student.passwordSalt)
        );
        return calculatedHash === student.passwordHash;
    }

    function addStudent(student) {
        const students = getStudents();

        if (findDuplicate(student.email, student.rollNumber)) {
            throw new Error('An account already uses that email address or roll number.');
        }

        students.push(student);
        saveStudents(students);
    }

    function updateStudent(email, updates) {
        const students = getStudents();
        const normalizedEmail = normalizeEmail(email);
        const index = students.findIndex(function (student) {
            return normalizeEmail(student.email) === normalizedEmail;
        });

        if (index === -1) {
            throw new Error('The student account could not be found.');
        }

        const nextEmail = updates.email || students[index].email;
        const nextRollNumber = updates.rollNumber || students[index].rollNumber;
        const duplicate = findDuplicate(nextEmail, nextRollNumber, normalizedEmail);

        if (duplicate) {
            throw new Error('That email address or roll number belongs to another account.');
        }

        students[index] = Object.assign({}, students[index], updates);
        saveStudents(students);
        return students[index];
    }

    function createSession(student, rememberIdentifier, identifier) {
        sessionStorage.setItem(SESSION_KEY, JSON.stringify({
            email: normalizeEmail(student.email),
            startedAt: new Date().toISOString()
        }));

        if (rememberIdentifier) {
            writeStorage(localStorage, REMEMBER_KEY, String(identifier || '').trim());
        } else {
            try { localStorage.removeItem(REMEMBER_KEY); } catch (error) { /* Optional preference. */ }
        }
    }

    function getCurrentStudent() {
        let savedSession;
        try {
            savedSession = readStorage(sessionStorage, SESSION_KEY);
        } catch (error) {
            return null;
        }
        if (!savedSession) {
            return null;
        }

        try {
            const session = JSON.parse(savedSession);
            return findStudent(session.email);
        } catch (error) {
            clearSession();
            return null;
        }
    }

    function clearSession() {
        try { sessionStorage.removeItem(SESSION_KEY); } catch (error) { /* Storage may be disabled. */ }
    }

    function getRememberedIdentifier() {
        try { return readStorage(localStorage, REMEMBER_KEY) || ''; } catch (error) { return ''; }
    }

    function getFailedLoginAttempts() {
        let stored;
        try { stored = readStorage(localStorage, ATTEMPTS_KEY); } catch (error) { return 0; }
        const attempts = Number.parseInt(stored || '0', 10);
        return Number.isFinite(attempts) && attempts >= 0 ? attempts : 0;
    }

    function recordFailedLogin() {
        const attempts = getFailedLoginAttempts() + 1;
        try { writeStorage(localStorage, ATTEMPTS_KEY, String(attempts)); } catch (error) { /* Optional counter. */ }
        return attempts;
    }

    document.addEventListener('click', function (event) {
        const logoutLink = event.target.closest('[data-logout-link]');
        if (logoutLink) {
            clearSession();
        }
    });

    window.StudentAuth = {
        addStudent: addStudent,
        clearSession: clearSession,
        createPasswordRecord: createPasswordRecord,
        createSession: createSession,
        findDuplicate: findDuplicate,
        findStudent: findStudent,
        getCurrentStudent: getCurrentStudent,
        getFailedLoginAttempts: getFailedLoginAttempts,
        getRememberedIdentifier: getRememberedIdentifier,
        getStudents: getStudents,
        normalizeEmail: normalizeEmail,
        normalizeRollNumber: normalizeRollNumber,
        recordFailedLogin: recordFailedLogin,
        updateStudent: updateStudent,
        verifyPassword: verifyPassword
    };
}());
