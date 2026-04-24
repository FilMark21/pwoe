<?php
// db_connect.php - Database connection settings

$host = 'localhost';
$dbname = 'pos_system';
$username = 'root'; // default for XAMPP
$password = '';     // default for XAMPP

try {
    $pdo = new PDO("mysql:host=$host;dbname=$dbname", $username, $password);
    
    // Set error mode to exception
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    
    // Return connection object
    return $pdo;

} catch (PDOException $e) {
    die("Connection failed: " . $e->getMessage());
}
?>
