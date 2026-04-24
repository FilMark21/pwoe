<?php
// api/admins.php - CRUD for Admin accounts
header('Content-Type: application/json');
$pdo = require '../db_connect.php';

$method = $_SERVER['REQUEST_METHOD'];

switch ($method) {
    case 'GET':
        // List all admins
        $stmt = $pdo->query("SELECT id, username, role, created_at FROM admins ORDER BY created_at DESC");
        echo json_encode($stmt->fetchAll(PDO::FETCH_ASSOC));
        break;

    case 'POST':
        // Create new admin
        $data = json_decode(file_get_contents('php://input'), true);
        if (isset($data['username']) && isset($data['password'])) {
            try {
                $stmt = $pdo->prepare("INSERT INTO admins (username, password) VALUES (?, ?)");
                $stmt->execute([$data['username'], $data['password']]);
                echo json_encode(['success' => true, 'message' => 'Admin created successfully']);
            } catch (PDOException $e) {
                echo json_encode(['success' => false, 'message' => 'Username already exists or database error.']);
            }
        }
        break;

    case 'DELETE':
        // Delete admin
        if (isset($_GET['id'])) {
            $stmt = $pdo->prepare("DELETE FROM admins WHERE id = ? AND username != 'admin'");
            $stmt->execute([$_GET['id']]);
            echo json_encode(['success' => true]);
        }
        break;
}
?>
