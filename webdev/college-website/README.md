# GCET Jammu College Website

An existing GCET Jammu college website project built with HTML, CSS, JavaScript, PHP, and MySQL. The original public pages and design are retained. The project includes an administrator admission-record area and a separate, browser-only student portal for classroom demonstration.

## Features

- Public home, about, faculty, student resources, gallery, contact, and admission pages.
- PHP/MySQL admission form with server-side validation, prepared statements, safe output, and duplicate email/roll-number prevention.
- Administrator login with PHP sessions, password verification, CSRF protection, and an admission CRUD dashboard.
- Separate student registration and login demonstration with profile editing, password reset/change, a protected dashboard, theme preference, and session logout.
- Responsive layouts using the existing `styles.css`.

## Important authentication note

The administrator uses PHP sessions and the MySQL `admins` table. Student demonstration accounts are stored in the browser's `localStorage`; passwords are stored as salted PBKDF2 hashes, not as the entered password. Student sessions use `sessionStorage`. This client-side student authentication is **not production security** and must not be used with real or reused passwords.

## Main routes

| Purpose | Page |
|---|---|
| Public home | `index.html` |
| Admission form | `admission.html` |
| Administrator login | `login.php` |
| Administrator records | `admin_admissions.php` |
| Student resources and student login/register entry | `students.html` |
| Student registration | `register.html` |
| Student demonstration login | `student-login.html` |
| Student dashboard | `dashboard.html` |
| Student profile | `profile.html` |
| Demonstration password reset/change | `forgot-password.html`, `change-password.html` |

Administrator and student login are separate. Do not restore the deleted `login.html`: student users use `student-login.html`, while `login.php` remains the administrator login.

## Setup and testing

Use the [SETUP_GUIDE.md](./SETUP_GUIDE.md) for XAMPP, database, administrator account, run, and test instructions. JavaScript features require the site to be served from `http://localhost/college-website/`; opening the pages as `file://` can prevent browser cryptography APIs from working.

## Project learning guide

[VIVA_PREPARATION.md](./VIVA_PREPARATION.md) explains the project's HTML, CSS, JavaScript, browser storage, PHP/MySQL, prepared statements, CRUD, password hashing, CSRF, and validation examples.

## Current project status

See [PROJECT_STATUS.md](./PROJECT_STATUS.md) for inspected features, database details, test results, and remaining limitations.
