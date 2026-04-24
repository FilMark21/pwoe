<?php
// api/repair.php
header('Content-Type: application/json');

$host = 'localhost';
$user = 'root';
$pass = '';

try {
    $pdo = new PDO("mysql:host=$host", $user, $pass);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);

    // 1. Create Database
    $pdo->exec("CREATE DATABASE IF NOT EXISTS pos_system");
    $pdo->exec("USE pos_system");

    // 2. Create Orders Table
    $pdo->exec("CREATE TABLE IF NOT EXISTS orders (
        order_id INT AUTO_INCREMENT PRIMARY KEY,
        customer_id INT,
        customer_name VARCHAR(255),
        email VARCHAR(255),
        contact VARCHAR(50),
        subtotal VARCHAR(50),
        discount VARCHAR(50),
        service_fee VARCHAR(50),
        tax VARCHAR(50),
        total VARCHAR(50),
        items TEXT,
        order_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )");

    // 3. Create Admins Table
    $pdo->exec("CREATE TABLE IF NOT EXISTS admins (
        id INT AUTO_INCREMENT PRIMARY KEY,
        username VARCHAR(100) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        role VARCHAR(50) DEFAULT 'Admin',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )");

    // 4. Ensure default admin
    $stmt = $pdo->prepare("SELECT * FROM admins WHERE username = 'admin'");
    $stmt->execute();
    if (!$stmt->fetch()) {
        $pdo->exec("INSERT INTO admins (username, password) VALUES ('admin', 'admin123')");
    }

    echo json_encode(["status" => "success", "message" => "Database 'pos_system' and tables have been successfully repaired or created!"]);

} catch (PDOException $e) {
    echo json_encode(["status" => "error", "message" => "Repair failed: " . $e->getMessage()]);
}
?>
