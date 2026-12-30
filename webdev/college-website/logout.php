<?php
require_once __DIR__ . '/config/admin_session.php';

if (empty($_SESSION['admin_id'])) {
    header('Location: login.php');
    exit();
}

$submittedToken = $_POST['csrf_token'] ?? '';

if ($_SERVER['REQUEST_METHOD'] !== 'POST' ||
    !is_string($submittedToken) ||
    !hash_equals($_SESSION['csrf_token'] ?? '', $submittedToken)) {
    http_response_code(403);
    exit('Invalid request.');
}

$_SESSION = [];

if (ini_get('session.use_cookies')) {
    $cookie = session_get_cookie_params();

    setcookie(session_name(), '', [
        'expires' => time() - 42000,
        'path' => $cookie['path'],
        'domain' => $cookie['domain'],
        'secure' => $cookie['secure'],
        'httponly' => $cookie['httponly'],
        'samesite' => $cookie['samesite']
    ]);
}

session_destroy();

header('Location: login.php?logged_out=1');
exit();
