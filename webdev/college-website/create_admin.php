
<?php
if (PHP_SAPI !== 'cli') {
    http_response_code(404);
    exit();
}

require_once __DIR__ . '/config/database.php';

function prompt(string $label): string
{
    fwrite(STDOUT, $label);
    $value = fgets(STDIN);

    return $value === false ? '' : rtrim($value, "\r\n");
}

$name = trim(prompt('Administrator name: '));
$email = strtolower(trim(prompt('Administrator email: ')));
$password = prompt('Administrator password: ');

if ($name === '' || !filter_var($email, FILTER_VALIDATE_EMAIL) || $password === '') {
    fwrite(STDERR, "A name, valid email, and non-empty password are required.\n");
    $conn->close();
    exit(1);
}

$check = $conn->prepare('SELECT id FROM admins WHERE email = ?');
$check->bind_param('s', $email);
$check->execute();
$existingAdmin = $check->get_result()->fetch_assoc();
$check->close();

if ($existingAdmin) {
    fwrite(STDERR, "An administrator with that email already exists.\n");
    $conn->close();
    exit(1);
}

$passwordHash = password_hash($password, PASSWORD_DEFAULT);
$insert = $conn->prepare(
    'INSERT INTO admins (name, email, password) VALUES (?, ?, ?)'
);
$insert->bind_param('sss', $name, $email, $passwordHash);

try {
    $insert->execute();
    fwrite(STDOUT, "Administrator account created successfully.\n");
} catch (mysqli_sql_exception $exception) {
    error_log('Administrator account creation failed: ' . $exception->getMessage());
    fwrite(STDERR, "Unable to create the administrator account.\n");
    $insert->close();
    $conn->close();
    exit(1);
}

$insert->close();
$conn->close();
?>
