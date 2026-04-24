// api/customers.php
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
            // Fetch all customers
            $stmt = $pdo->query("SELECT * FROM customers ORDER BY created_at DESC");
            echo json_encode($stmt->fetchAll(PDO::FETCH_ASSOC));
            break;

        case 'POST':
            // Add new customer
            $data = json_decode(file_get_contents("php://input"), true);
            
            if (!$data) {
                echo json_encode(["status" => "error", "message" => "No data received"]);
                exit;
            }

            $sql = "INSERT INTO customers (name, email, contact, location, order_date, membership, member_id) 
                    VALUES (?, ?, ?, ?, ?, ?, ?)";
            
            $stmt = $pdo->prepare($sql);
            $stmt->execute([
                $data['name'] ?? '',
                $data['email'] ?? '',
                $data['contact'] ?? '',
                $data['location'] ?? '',
                $data['date'] ?? null,
                $data['membership'] ?? null,
                $data['memberId'] ?? null
            ]);
            
            echo json_encode(["status" => "success", "id" => $pdo->lastInsertId()]);
            break;

        case 'DELETE':
            // Delete customer
            $id = $_GET['id'] ?? null;
            if (!$id) {
                echo json_encode(["status" => "error", "message" => "Missing ID"]);
                exit;
            }
            $stmt = $pdo->prepare("DELETE FROM customers WHERE id = ?");
            $stmt->execute([$id]);
            echo json_encode(["status" => "success"]);
            break;
    }
} catch (PDOException $e) {
    echo json_encode(["status" => "error", "message" => $e->getMessage()]);
}
?>

