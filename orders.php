// api/orders.php
error_reporting(E_ALL);
ini_set('display_errors', 1);
header("Content-Type: application/json");

try {
    $pdo = require '../db_connect.php';
} catch (Exception $e) {
    echo json_encode(["status" => "error", "message" => "Database connection failed: " . $e->getMessage()]);
    exit;
}

$method = $_SERVER['REQUEST_METHOD'];

try {
    switch ($method) {
        case 'GET':
            // Fetch all orders
            $stmt = $pdo->query("SELECT * FROM orders ORDER BY order_date DESC");
            echo json_encode($stmt->fetchAll(PDO::FETCH_ASSOC));
            break;

        case 'POST':
            // Add new order
            $data = json_decode(file_get_contents("php://input"), true);
            
            if (!$data) {
                echo json_encode(["status" => "error", "message" => "No data received"]);
                exit;
            }

            $sql = "INSERT INTO orders (customer_name, email, contact, subtotal, discount, service_fee, tax, total, items) 
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)";
            
            $stmt = $pdo->prepare($sql);
            $stmt->execute([
                $data['customerName'] ?? 'Guest',
                $data['email'] ?? '',
                $data['contact'] ?? '',
                $data['subtotal'] ?? '₱0.00',
                $data['discount'] ?? '₱0.00',
                $data['serviceFee'] ?? '₱0.00',
                $data['tax'] ?? '₱0.00',
                $data['total'] ?? '₱0.00',
                $data['items'] ?? ''
            ]);
            
            echo json_encode(["status" => "success", "orderId" => $pdo->lastInsertId()]);
            break;

        case 'DELETE':
            // Mark order as done (delete it from active view)
            if (isset($_GET['id'])) {
                $stmt = $pdo->prepare("DELETE FROM orders WHERE order_id = ?");
                $stmt->execute([$_GET['id']]);
                echo json_encode(["status" => "success"]);
            } else {
                echo json_encode(["status" => "error", "message" => "Missing order ID"]);
            }
            break;
    }
} catch (PDOException $e) {
    echo json_encode(["status" => "error", "message" => $e->getMessage()]);
}
?>

