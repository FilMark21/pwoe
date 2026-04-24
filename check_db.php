<?php
require 'db_connect.php';
$stmt = $pdo->query("SELECT COUNT(*) FROM orders");
echo "Order Count: " . $stmt->fetchColumn() . "\n";
$stmt = $pdo->query("SELECT * FROM orders LIMIT 5");
print_r($stmt->fetchAll(PDO::FETCH_ASSOC));
?>
