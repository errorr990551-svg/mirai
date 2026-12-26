<?php
// Backup for the website's enquiry forms (src/utils/sendEnquiry.js). When a visitor's browser cannot
// get an enquiry to the form server, this server passes it on. It does not send the email itself,
// because PHP mail() fails for this domain on the web host.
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

$data = json_decode(file_get_contents('php://input'), true) ?: $_POST;
$field = fn($key, $ifBlank = '') => trim($data[$key] ?? '') ?: $ifBlank;

$enquiry = [
    'name' => $field('name'),
    'phone' => $field('phone'),
    'email' => $field('email', 'Not provided'),
    'company' => $field('company', 'Not provided'),
    'location' => $field('location', 'Not provided'),
    'message' => $field('message', 'General RFQ Quote Request'),
];

if (!$enquiry['name'] || !$enquiry['phone']) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Name and phone are required']);
    exit;
}

$request = curl_init('https://mirai.errorr990551.workers.dev/api/contact');
curl_setopt_array($request, [
    CURLOPT_POST => true,
    CURLOPT_POSTFIELDS => json_encode($enquiry, JSON_INVALID_UTF8_SUBSTITUTE),
    CURLOPT_HTTPHEADER => ['Content-Type: application/json'],
    CURLOPT_USERAGENT => 'miraitechnologies.net enquiry backup',
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_CONNECTTIMEOUT => 5,
    CURLOPT_TIMEOUT => 12,
]);
$reply = json_decode((string) curl_exec($request), true);

if (curl_getinfo($request, CURLINFO_RESPONSE_CODE) !== 200 || empty($reply['success'])) {
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'message' => 'Sorry, your request could not be sent. Please call our sales desk at +91 93213 98188 or email sales@miraitechnologies.net.'
    ]);
    exit;
}

echo json_encode(['success' => true, 'message' => $reply['message'] ?? '']);
