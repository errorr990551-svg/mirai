<?php
error_reporting(E_ALL);
ini_set('display_errors', 0);
ini_set('memory_limit', '512M');
set_time_limit(300);
ignore_user_abort(true);

header('Content-Type: text/plain; charset=utf-8');

$expected_token = '%%DEPLOY_TOKEN%%';
$provided_token = isset($_GET['token']) ? (string)$_GET['token'] : '';

if (empty($expected_token) || !hash_equals($expected_token, $provided_token)) {
    http_response_code(403);
    echo "ERROR: Unauthorized access.";
    exit;
}

$zip_file = __DIR__ . '/deploy_payload.zip';

if (!file_exists($zip_file)) {
    http_response_code(404);
    echo "ERROR: deploy_payload.zip not found on server.";
    exit;
}

if (!class_exists('ZipArchive')) {
    http_response_code(500);
    echo "ERROR: PHP ZipArchive extension is not available.";
    exit;
}

$zip = new ZipArchive();
$res = $zip->open($zip_file);

if ($res !== TRUE) {
    http_response_code(500);
    echo "ERROR: Unable to open zip file (Code: $res).";
    exit;
}

$target_dir = __DIR__;
$extracted = $zip->extractTo($target_dir);
$zip->close();

if (!$extracted) {
    http_response_code(500);
    echo "ERROR: Failed to extract files.";
    exit;
}

// Self-destruct temporary deploy files
@unlink($zip_file);
@unlink(__FILE__);

echo "DEPLOY_SUCCESS: All files extracted and cleaned up successfully.";

// Failed deploys once uploaded into a second "public_html" folder inside this one.
// Remove the deploy's own files and the empty folders left there. Anything else stays:
// rmdir() refuses a folder that still holds something, and links are never followed.
function remove_empty_folders($dir, &$count) {
    foreach (scandir($dir) ?: [] as $name) {
        if ($name === '.' || $name === '..') {
            continue;
        }
        $path = $dir . '/' . $name;
        if (is_dir($path) && !is_link($path)) {
            remove_empty_folders($path, $count);
        } else {
            $count['kept']++;
        }
    }
    if (@rmdir($dir)) {
        $count['folders']++;
    }
}

$old_dir = __DIR__ . '/public_html';
if (is_dir($old_dir) && !is_link($old_dir)) {
    $count = ['files' => 0, 'folders' => 0, 'kept' => 0];
    foreach (['deploy_payload.zip', 'deploy_extract.php', '.ftp-deploy-sync-state.json'] as $name) {
        if (is_file("$old_dir/$name") && @unlink("$old_dir/$name")) {
            $count['files']++;
        }
    }
    remove_empty_folders($old_dir, $count);
    clearstatcache();
    echo " Old upload folder: removed {$count['files']} files and {$count['folders']} empty folders, ";
    echo "kept {$count['kept']} other items, folder " . (is_dir($old_dir) ? 'still there.' : 'gone.');
}
