<?php
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    header('Location: admission.html');
    exit();
}

header('Content-Type: text/html; charset=UTF-8');
header('Cache-Control: no-store, private');

function e($value): string
{
    return htmlspecialchars((string)$value, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
}

function posted_string(string $field, string $label, array &$errors): string
{
    $value = $_POST[$field] ?? '';

    if (!is_string($value)) {
        $errors[] = $label . ' must be a single text value.';
        return '';
    }

    return trim($value);
}

function text_length(string $value): int
{
    return function_exists('mb_strlen') ? mb_strlen($value, 'UTF-8') : strlen($value);
}

$errors = [];
$name = posted_string('name', 'Full name', $errors);
$rollNumber = posted_string('roll_number', 'Roll number', $errors);
$email = strtolower(posted_string('email', 'Email', $errors));
$dateOfBirth = posted_string('dob', 'Date of birth', $errors);
$mobile = posted_string('mobile', 'Mobile number', $errors);
$gender = posted_string('gender', 'Gender', $errors);
$course = posted_string('course', 'Course', $errors);
$address = posted_string('address', 'Address', $errors);

foreach ([
    'Full name' => $name,
    'Roll number' => $rollNumber,
    'Email' => $email,
    'Date of birth' => $dateOfBirth,
    'Mobile number' => $mobile,
    'Gender' => $gender,
    'Course' => $course
] as $label => $value) {
    if ($value === '') {
        $errors[] = $label . ' is required.';
    }
}

if ($name !== '' && text_length($name) > 100) {
    $errors[] = 'Full name must be 100 characters or fewer.';
}

if ($rollNumber !== '' && text_length($rollNumber) > 30) {
    $errors[] = 'Roll number must be 30 characters or fewer.';
}

if ($email !== '') {
    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        $errors[] = 'Enter a valid email address.';
    } elseif (text_length($email) > 100) {
        $errors[] = 'Email must be 100 characters or fewer.';
    }
}

if ($mobile !== '' && !preg_match('/^[6-9][0-9]{9}$/D', $mobile)) {
    $errors[] = 'Enter a valid 10-digit Indian mobile number starting with 6, 7, 8, or 9.';
}

if ($dateOfBirth !== '') {
    $date = DateTimeImmutable::createFromFormat('!Y-m-d', $dateOfBirth);
    $dateErrors = DateTimeImmutable::getLastErrors();

    if (
        !$date ||
        ($dateErrors !== false &&
            ($dateErrors['warning_count'] > 0 || $dateErrors['error_count'] > 0)) ||
        $date->format('Y-m-d') !== $dateOfBirth
    ) {
        $errors[] = 'Enter a valid date of birth.';
    } elseif ($date > new DateTimeImmutable('today')) {
        $errors[] = 'Date of birth cannot be in the future.';
    }
}

$allowedGenders = ['male', 'female', 'other'];
if ($gender !== '' && !in_array($gender, $allowedGenders, true)) {
    $errors[] = 'Select a valid gender from the form.';
}

$allowedCourses = ['cse', 'ece', 'ee', 'civil', 'mechanical'];
if ($course !== '' && !in_array($course, $allowedCourses, true)) {
    $errors[] = 'Select a valid course from the form.';
}

if (strlen($address) > 65535) {
    $errors[] = 'Address is too long.';
}

$allowedHobbies = ['sports', 'music', 'coding', 'reading'];
$submittedHobbies = $_POST['hobbies'] ?? [];
$hobbies = [];

if (!is_array($submittedHobbies)) {
    $errors[] = 'Select hobbies using the provided checkboxes.';
} else {
    foreach ($submittedHobbies as $hobby) {
        if (!is_string($hobby) || !in_array($hobby, $allowedHobbies, true)) {
            $errors[] = 'One or more selected hobbies are invalid.';
            break;
        }

        $hobbies[] = $hobby;
    }
}

$hobbies = array_values(array_unique($hobbies));
$hobbiesString = implode(', ', $hobbies);
$student = [
    'name' => $name,
    'roll_number' => $rollNumber,
    'email' => $email,
    'mobile' => $mobile,
    'course' => $course,
    'gender' => $gender,
    'date_of_birth' => $dateOfBirth,
    'hobbies' => $hobbiesString,
    'address' => $address
];

$responseTitle = 'Admission submitted successfully';
$responseMessage = '';
$isSuccess = false;

if (!$errors) {
    require_once __DIR__ . '/config/database.php';

    try {
        $duplicateCheck = $conn->prepare(
            'SELECT roll_number, email
             FROM admissions
             WHERE roll_number = ? OR email = ?
             LIMIT 1'
        );
        $duplicateCheck->bind_param('ss', $rollNumber, $email);
        $duplicateCheck->execute();
        $duplicate = $duplicateCheck->get_result()->fetch_assoc();
        $duplicateCheck->close();

        if ($duplicate) {
            if (strcasecmp($duplicate['roll_number'], $rollNumber) === 0) {
                $errors[] = 'That roll number is already registered.';
            }

            if (strcasecmp($duplicate['email'], $email) === 0) {
                $errors[] = 'That email address is already registered.';
            }
        } else {
            $insert = $conn->prepare(
                'INSERT INTO admissions
                    (student_name, roll_number, email, mobile, course,
                     gender, date_of_birth, hobbies, address)
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)'
            );
            $insert->bind_param(
                'sssssssss',
                $name,
                $rollNumber,
                $email,
                $mobile,
                $course,
                $gender,
                $dateOfBirth,
                $hobbiesString,
                $address
            );
            $insert->execute();
            $insert->close();
            $isSuccess = true;
            $responseMessage = 'Your admission details have been saved.';
        }
    } catch (mysqli_sql_exception $exception) {
        if ((int)$exception->getCode() === 1062) {
            $errors[] = 'That email address or roll number is already registered.';
        } else {
            error_log('Admission submission failed: ' . $exception->getMessage());
            http_response_code(500);
            $responseTitle = 'Submission could not be completed';
            $responseMessage = 'We could not save your admission right now. Please try again later.';
        }
    } finally {
        $conn->close();
    }
}

if ($errors) {
    http_response_code(422);
    $responseTitle = 'Please correct the following';
    $responseMessage = 'Your admission was not submitted. Review the errors and try again.';
}
?>
<!DOCTYPE html>
<html lang="en">

<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title><?php echo e($responseTitle); ?> | GCET Jammu</title>
    <link rel="stylesheet" href="styles.css">
    <style>
        .admission-result {
            max-width: 760px;
            margin: 30px auto 60px;
        }

        .admission-result-message {
            padding: 18px 20px;
            margin-bottom: 20px;
            border-radius: 8px;
            background: #fff7f2;
            border-left: 5px solid #c65d3b;
        }

        .admission-result-message.success {
            background: #f0f8f2;
            border-left-color: #6b8f71;
        }

        .admission-result-message h3 {
            margin-bottom: 6px;
        }

        .admission-result ul {
            margin: 0 0 20px 22px;
        }

        .admission-result .btn {
            margin-top: 10px;
        }
    </style>
</head>

<body>
    <header>
        <img src="images/gcetlogo.jpg" alt="GCET Jammu Logo">
        <div>
            <h1>Government College of Engineering and Technology</h1>
            <h2>Jammu</h2>
            <p>Autonomous College</p>
        </div>
        <a href="login.php" class="header-login">Login</a>
    </header>

    <nav>
        <ul>
            <li><a href="index.html">Home</a></li>
            <li><a href="about.html">About</a></li>
            <li><a href="faculty.html">Faculty</a></li>
            <li><a href="students.html">Students</a></li>
            <li><a href="admission.html">Admissions</a></li>
            <li><a href="gallery.html">Gallery</a></li>
            <li><a href="contact.html">Contact</a></li>
        </ul>
    </nav>

    <main>
        <section class="page-heading">
            <h2><?php echo e($responseTitle); ?></h2>
            <p><?php echo e($responseMessage); ?></p>
        </section>

        <section class="admission-result">
            <?php if ($errors): ?>
                <div class="admission-result-message" role="alert">
                    <h3>We found <?php echo count($errors); ?> issue(s):</h3>
                    <ul>
                        <?php foreach ($errors as $error): ?>
                            <li><?php echo e($error); ?></li>
                        <?php endforeach; ?>
                    </ul>
                    <a href="admission.html" class="btn">Return to admission form</a>
                </div>
            <?php elseif ($isSuccess): ?>
                <div class="admission-result-message success" role="status">
                    <h3>Thank you, <?php echo e($student['name']); ?>.</h3>
                    <p>Your admission form was submitted successfully. Here are the details received:</p>
                </div>

                <div class="info-box">
                    <p><strong>Roll number:</strong> <?php echo e($student['roll_number']); ?></p>
                    <p><strong>Email:</strong> <?php echo e($student['email']); ?></p>
                    <p><strong>Mobile:</strong> <?php echo e($student['mobile']); ?></p>
                    <p><strong>Course:</strong> <?php echo e($student['course']); ?></p>
                    <p><strong>Gender:</strong> <?php echo e($student['gender']); ?></p>
                    <p><strong>Date of birth:</strong> <?php echo e($student['date_of_birth']); ?></p>
                    <p><strong>Hobbies:</strong> <?php echo e($student['hobbies'] !== '' ? $student['hobbies'] : 'None selected'); ?></p>
                    <p><strong>Address:</strong> <?php echo e($student['address'] !== '' ? $student['address'] : 'Not provided'); ?></p>
                    <a href="admission.html" class="btn">Back to admission page</a>
                </div>
            <?php else: ?>
                <div class="admission-result-message" role="alert">
                    <p><?php echo e($responseMessage); ?></p>
                    <a href="admission.html" class="btn">Return to admission form</a>
                </div>
            <?php endif; ?>
        </section>
    </main>

    <footer>
        <p>&copy; 2026 GCET Jammu. All rights reserved.</p>
    </footer>
</body>

</html>
