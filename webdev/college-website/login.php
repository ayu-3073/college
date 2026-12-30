<?php
require_once __DIR__ . '/config/admin_session.php';

if (!empty($_SESSION['admin_id'])) {
    header('Location: admin_admissions.php');
    exit();
}

require_once __DIR__ . '/config/database.php';

if (empty($_SESSION['csrf_token'])) {
    $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
}

$error = '';
$message = isset($_GET['logged_out']) ? 'You have been logged out.' : '';
$email = '';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $emailInput = $_POST['email'] ?? '';
    $passwordInput = $_POST['password'] ?? '';
    $submittedToken = $_POST['csrf_token'] ?? '';
    $email = is_string($emailInput) ? strtolower(trim($emailInput)) : '';
    $password = is_string($passwordInput) ? $passwordInput : '';

    if (!is_string($submittedToken) ||
        !hash_equals($_SESSION['csrf_token'], $submittedToken)) {
        $error = 'Your login form expired. Please try again.';
    } elseif (!filter_var($email, FILTER_VALIDATE_EMAIL) || $password === '') {
        $error = 'Enter a valid email address and password.';
    } else {
        try {
            $stmt = $conn->prepare(
                'SELECT id, name, password FROM admins WHERE email = ?'
            );
            $stmt->bind_param('s', $email);
            $stmt->execute();

            $admin = $stmt->get_result()->fetch_assoc();
            $stmt->close();

            if ($admin && password_verify($password, $admin['password'])) {
                session_regenerate_id(true);
                $_SESSION['admin_id'] = (int)$admin['id'];
                $_SESSION['admin_name'] = $admin['name'];
                $_SESSION['csrf_token'] = bin2hex(random_bytes(32));

                $conn->close();
                header('Location: admin_admissions.php');
                exit();
            }

            $error = 'The email or password is incorrect.';
        } catch (mysqli_sql_exception $exception) {
            error_log('Administrator login failed: ' . $exception->getMessage());
            $error = 'Login is temporarily unavailable. Please try again.';
        }
    }
}

$conn->close();

function e($value): string
{
    return htmlspecialchars((string)$value, ENT_QUOTES, 'UTF-8');
}
?>
<!DOCTYPE html>
<html lang="en">

<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Administrator Login | GCET Jammu</title>
    <link rel="stylesheet" href="styles.css">
</head>

<body>
    <header>
        <img src="images/gcetlogo.jpg" alt="GCET Jammu Logo">
        <div>
            <h1>Government College of Engineering and Technology</h1>
            <h2>Jammu</h2>
            <p>Administrator Portal</p>
        </div>
    </header>

    <nav>
        <ul>
            <li><a href="index.html">Home</a></li>
            <li><a href="about.html">About</a></li>
            <li><a href="admission.html">Admissions</a></li>
            <li><a href="contact.html">Contact</a></li>
        </ul>
    </nav>

    <main>
        <section class="login-section">
            <div class="login-box">
                <h2>Administrator Login</h2>
                <p class="login-subtitle">Sign in to manage student admission records.</p>

                <?php if ($message): ?>
                    <p class="success-message" role="status"><?php echo e($message); ?></p>
                <?php endif; ?>

                <?php if ($error): ?>
                    <p class="error-message" role="alert"><?php echo e($error); ?></p>
                <?php endif; ?>

                <form method="POST" action="login.php">
                    <input type="hidden" name="csrf_token"
                           value="<?php echo e($_SESSION['csrf_token']); ?>">

                    <div class="login-group">
                        <label for="email">Administrator email</label>
                        <input type="email" id="email" name="email"
                               value="<?php echo e($email); ?>"
                               autocomplete="username" required>
                    </div>

                    <div class="login-group">
                        <label for="password">Password</label>
                        <input type="password" id="password" name="password"
                               autocomplete="current-password" required>
                    </div>

                    <button type="submit" class="login-btn">Login</button>
                </form>

                <p class="register-text">
                    Administrator accounts must be created from the local PHP CLI.
                </p>
            </div>
        </section>
    </main>

    <footer>
        <p>&copy; 2026 GCET Jammu. All rights reserved.</p>
    </footer>
</body>

</html>
