
<?php
require_once __DIR__ . '/config/admin_session.php';
require_admin();

require_once __DIR__ . '/config/database.php';

$message = "";
$error = "";

// 2. CSRF protection
if (empty($_SESSION['csrf_token'])) {
    $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
}

// 3. UPDATE student
if ($_SERVER["REQUEST_METHOD"] === "POST" &&
    isset($_POST['update_student'])) {

    $submittedToken = $_POST['csrf_token'] ?? '';

    if (!is_string($submittedToken) ||
        !hash_equals($_SESSION['csrf_token'], $submittedToken)) {
        die("Invalid request.");
    }

    $id = (int)($_POST['id'] ?? 0);
    $name = trim($_POST['student_name'] ?? '');
    $roll = trim($_POST['roll_number'] ?? '');
    $email = trim($_POST['email'] ?? '');
    $course = trim($_POST['course'] ?? '');
    $gender = trim($_POST['gender'] ?? '');

    if ($id <= 0 || $name === '' || $roll === '' ||
        !filter_var($email, FILTER_VALIDATE_EMAIL) ||
        $course === '' || $gender === '') {

        $error = "Please enter valid details.";

    } else {

        $stmt = $conn->prepare(
            "UPDATE admissions
             SET student_name=?, roll_number=?,
                 email=?, course=?, gender=?
             WHERE id=?"
        );

        $stmt->bind_param(
            "sssssi",
            $name, $roll, $email, $course, $gender, $id
        );

        if ($stmt->execute()) {
            header("Location: admin_admissions.php?status=updated");
            exit();
        } else {
            $error = "Unable to update record.";
        }

        $stmt->close();
    }
}

// 4. DELETE student
if ($_SERVER["REQUEST_METHOD"] === "POST" &&
    isset($_POST['delete_student'])) {

    $submittedToken = $_POST['csrf_token'] ?? '';

    if (!is_string($submittedToken) ||
        !hash_equals($_SESSION['csrf_token'], $submittedToken)) {
        die("Invalid request.");
    }

    $id = (int)($_POST['id'] ?? 0);

    if ($id > 0) {
        $stmt = $conn->prepare(
            "DELETE FROM admissions WHERE id=?"
        );

        $stmt->bind_param("i", $id);

        if ($stmt->execute()) {
            header("Location: admin_admissions.php?status=deleted");
            exit();
        } else {
            $error = "Unable to delete record.";
        }

        $stmt->close();
    }
}

// 5. Success messages
if (isset($_GET['status'])) {
    if ($_GET['status'] === 'updated') {
        $message = "Student updated successfully!";
    }

    if ($_GET['status'] === 'deleted') {
        $message = "Student deleted successfully!";
    }
}

// 6. Get student selected for editing
$editStudent = null;

if (isset($_GET['edit'])) {

    $editId = (int)$_GET['edit'];

    $stmt = $conn->prepare(
        "SELECT id, student_name, roll_number,
                email, course, gender
         FROM admissions WHERE id=?"
    );

    $stmt->bind_param("i", $editId);
    $stmt->execute();

    $result = $stmt->get_result();
    $editStudent = $result->fetch_assoc();

    $stmt->close();
}

// 7. Total student count
$countResult = $conn->query(
    "SELECT COUNT(*) AS total FROM admissions"
);

$totalStudents = $countResult->fetch_assoc()['total'];

// 8. Search records
$search = trim($_GET['search'] ?? '');

if ($search !== '') {

    $sql = "SELECT id, student_name, roll_number,
                   email, course, gender
            FROM admissions
            WHERE student_name LIKE ?
               OR roll_number LIKE ?
            ORDER BY id DESC";

    $stmt = $conn->prepare($sql);

    $term = "%" . $search . "%";
    $stmt->bind_param("ss", $term, $term);
    $stmt->execute();

    $students = $stmt->get_result();

} else {

    $students = $conn->query(
        "SELECT id, student_name, roll_number,
                email, course, gender
         FROM admissions ORDER BY id DESC"
    );
}

// 9. Escape output
function e($value) {
    return htmlspecialchars((string)$value, ENT_QUOTES, 'UTF-8');
}
?>

<!DOCTYPE html>
<html lang="en">

<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">

<title>Student Records | GCET Jammu</title>

<link rel="stylesheet" href="styles.css">

<style>
.records-page {
    max-width: 1200px;
    margin: 50px auto;
    padding: 20px;
}

.records-heading {
    text-align: center;
    margin-bottom: 35px;
}

.records-heading h2 {
    font-size: 32px;
    color: #293944;
}

.records-card {
    background: white;
    padding: 25px;
    border-radius: 12px;
    box-shadow: 0 4px 15px rgba(0,0,0,0.08);
    margin-bottom: 25px;
}

.total-box {
    border-left: 5px solid #c65d3d;
}

.total-box h3 {
    color: #777;
}

.total-box .number {
    font-size: 35px;
    font-weight: bold;
    color: #c65d3d;
}

.search-form {
    display: flex;
    gap: 10px;
    margin-bottom: 20px;
}

.search-form input {
    flex: 1;
    padding: 12px;
    border: 1px solid #ddd;
    border-radius: 6px;
}

button, .edit-link {
    padding: 10px 15px;
    border: none;
    border-radius: 5px;
    cursor: pointer;
    text-decoration: none;
    display: inline-block;
}

.search-form button, .save-button {
    background: #c65d3d;
    color: white;
}

.edit-link {
    background: #2879b9;
    color: white;
}

.delete-button {
    background: #d94343;
    color: white;
}

.table-wrapper {
    overflow-x: auto;
}

.records-table {
    width: 100%;
    border-collapse: collapse;
}

.records-table th,
.records-table td {
    padding: 14px;
    border-bottom: 1px solid #eee;
    text-align: left;
}

.records-table th {
    background: #c65d3d;
    color: white;
}

.records-table tr:hover {
    background: #fff7f2;
}

.edit-form input,
.edit-form select {
    width: 100%;
    padding: 11px;
    margin: 7px 0 15px;
    border: 1px solid #ddd;
    border-radius: 6px;
    box-sizing: border-box;
}

.edit-form label {
    font-weight: bold;
}

.success-message {
    color: green;
}

.error-message {
    color: red;
}

.logout-form {
    text-align: right;
}

.logout-link {
    color: #c65d3d;
    font-weight: bold;
    border: 0;
    background: none;
    padding: 0;
    cursor: pointer;
    font: inherit;
    text-decoration: underline;
}

.back-link {
    display: inline-block;
    margin-top: 20px;
    color: #c65d3d;
    text-decoration: none;
    font-weight: bold;
}
</style>
</head>

<body>

<header>
    <img src="images/gcetlogo.jpg" alt="GCET Logo">

    <div>
        <h1>Government College of Engineering and Technology</h1>
        <h2>Jammu</h2>
        <p>Autonomous College</p>
    </div>
</header>

<nav>
    <ul>
        <li><a href="index.html">Home</a></li>
        <li><a href="about.html">About</a></li>
        <li><a href="faculty.html">Faculty</a></li>
        <li><a href="students.html">Students</a></li>
        <li><a href="admission.html">Admissions</a></li>
    </ul>
</nav>

<main class="records-page">

    <div class="records-heading">
        <h2>Student Management Dashboard</h2>
        <p>Welcome, <?php echo e($_SESSION['admin_name'] ?? 'Administrator'); ?>!</p>
        <p>View and manage registered student records.</p>
        <form method="POST" action="logout.php" class="logout-form">
            <input type="hidden" name="csrf_token"
                   value="<?php echo e($_SESSION['csrf_token']); ?>">
            <button type="submit" class="logout-link">Logout</button>
        </form>
    </div>

    <?php if ($message): ?>
        <p class="success-message"><?php echo e($message); ?></p>
    <?php endif; ?>

    <?php if ($error): ?>
        <p class="error-message"><?php echo e($error); ?></p>
    <?php endif; ?>

    <div class="records-card total-box">
        <h3>Total Registered Students</h3>
        <div class="number">
            <?php echo e($totalStudents); ?>
        </div>
    </div>

    <!-- EDIT FORM -->
    <?php if ($editStudent): ?>

    <div class="records-card">

        <h3>Edit Student Details</h3>

        <form method="POST" class="edit-form">

            <input type="hidden" name="csrf_token"
                   value="<?php echo e($_SESSION['csrf_token']); ?>">

            <input type="hidden" name="id"
                   value="<?php echo e($editStudent['id']); ?>">

            <label>Student Name</label>
            <input type="text" name="student_name"
                   value="<?php echo e($editStudent['student_name']); ?>"
                   required>

            <label>Roll Number</label>
            <input type="text" name="roll_number"
                   value="<?php echo e($editStudent['roll_number']); ?>"
                   required>

            <label>Email</label>
            <input type="email" name="email"
                   value="<?php echo e($editStudent['email']); ?>"
                   required>

            <label>Course</label>
            <select name="course" required>
                <?php
                $courses = [
                    'cse' => 'CSE',
                    'ece' => 'ECE',
                    'ee' => 'Electrical Engineering',
                    'civil' => 'Civil Engineering',
                    'mechanical' => 'Mechanical Engineering'
                ];

                foreach ($courses as $value => $label):
                ?>
                <option value="<?php echo e($value); ?>"
                    <?php echo ($editStudent['course'] === $value) ? 'selected' : ''; ?>>
                    <?php echo e($label); ?>
                </option>
                <?php endforeach; ?>
            </select>

            <label>Gender</label>
            <select name="gender" required>
                <?php foreach (['male','female','other'] as $gender): ?>
                <option value="<?php echo e($gender); ?>"
                    <?php echo ($editStudent['gender'] === $gender) ? 'selected' : ''; ?>>
                    <?php echo ucfirst($gender); ?>
                </option>
                <?php endforeach; ?>
            </select>

            <button type="submit" name="update_student"
                    class="save-button">
                Save Changes
            </button>

            <a href="admin_admissions.php">Cancel</a>

        </form>

    </div>

    <?php elseif (isset($_GET['edit'])): ?>

        <p class="error-message">Student record not found.</p>

    <?php endif; ?>

    <!-- SEARCH -->
    <div class="records-card">

        <h3>Search Student Records</h3>

        <form method="GET" action="admin_admissions.php"
              class="search-form">

            <input type="text" name="search"
                   placeholder="Search by name or roll number"
                   value="<?php echo e($search); ?>">

            <button type="submit">Search</button>

        </form>

        <!-- STUDENT TABLE -->
        <div class="table-wrapper">

            <table class="records-table">

                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Student Name</th>
                        <th>Roll Number</th>
                        <th>Email</th>
                        <th>Course</th>
                        <th>Gender</th>
                        <th>Actions</th>
                    </tr>
                </thead>

                <tbody>

                <?php if ($students && $students->num_rows > 0): ?>

                    <?php while ($row = $students->fetch_assoc()): ?>

                    <tr>
                        <td><?php echo e($row['id']); ?></td>
                        <td><?php echo e($row['student_name']); ?></td>
                        <td><?php echo e($row['roll_number']); ?></td>
                        <td><?php echo e($row['email']); ?></td>
                        <td><?php echo e($row['course']); ?></td>
                        <td><?php echo e($row['gender']); ?></td>

                        <td>
                            <a class="edit-link"
                               href="admin_admissions.php?edit=<?php echo e($row['id']); ?>">
                                Edit
                            </a>

                            <form method="POST"
                                  action="admin_admissions.php"
                                  style="display:inline;"
                                  onsubmit="return confirm('Are you sure you want to delete this student?');">

                                <input type="hidden" name="csrf_token"
                                       value="<?php echo e($_SESSION['csrf_token']); ?>">

                                <input type="hidden" name="id"
                                       value="<?php echo e($row['id']); ?>">

                                <button type="submit"
                                        name="delete_student"
                                        class="delete-button">
                                    Delete
                                </button>

                            </form>
                        </td>
                    </tr>

                    <?php endwhile; ?>

                <?php else: ?>

                    <tr>
                        <td colspan="7">No student records found.</td>
                    </tr>

                <?php endif; ?>

                </tbody>

            </table>

        </div>
    </div>

    <a href="students.html" class="back-link">
        ← Back to Student Resources
    </a>

</main>

<footer>
    <p>&copy; 2026 GCET Jammu. All rights reserved.</p>
</footer>

</body>
</html>

<?php
if (isset($stmt)) {
    $stmt->close();
}

$conn->close();
?>