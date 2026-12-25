<?php
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');
header('Content-Type: application/json; charset=utf-8');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Method not allowed']);
    exit;
}

$rawInput = file_get_contents('php://input');
$data = json_decode($rawInput, true);

if (!$data) {
    $data = $_POST;
}

$name = trim($data['name'] ?? '');
$phone = trim($data['phone'] ?? '');
$email = trim($data['email'] ?? 'Not provided');
$company = trim($data['company'] ?? 'Not provided');
$location = trim($data['location'] ?? 'Not provided');
$message = trim($data['message'] ?? 'General RFQ Quote Request');

if (empty($name) || empty($phone)) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Name and phone are required']);
    exit;
}

// Only a valid address may go into the email's headers. Anything else stays in the text below.
$replyTo = filter_var($email, FILTER_VALIDATE_EMAIL) ? $email : 'noreply@miraitechnologies.net';

$to = 'sales@miraitechnologies.net';
$subject = "New RFQ Inquiry from miraitechnologies.net - " . $name;
$body = "New Inquiry Details:\n\n"
      . "Name: " . $name . "\n"
      . "Phone: " . $phone . "\n"
      . "Email: " . $email . "\n"
      . "Company: " . $company . "\n"
      . "Location: " . $location . "\n"
      . "Message: " . $message . "\n"
      . "Date: " . date('Y-m-d H:i:s') . "\n";

$headers = "From: noreply@miraitechnologies.net\r\n"
         . "Reply-To: " . $replyTo . "\r\n"
         . "X-Mailer: PHP/" . phpversion();

if (!@mail($to, $subject, $body, $headers)) {
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'message' => 'Sorry, your request could not be sent. Please call our sales desk at +91 93213 98188 or email sales@miraitechnologies.net.'
    ]);
    exit;
}

echo json_encode([
    'success' => true,
    'message' => 'Quote request received! Our sales desk will contact you within 30 minutes.'
]);

