<?php
// Product search for AI assistants: a read-only MCP server (https://modelcontextprotocol.io) at /mcp.
// The tools and the product list come from data/agent.json (scripts/build_agent_files.mjs), the text of a
// product page from its Markdown version (scripts/prerender.mjs). Nothing is stored and nothing is sent:
// get_quote_link only makes a link, and the buyer sends the form.
//
// Two generations of the protocol are in use. Older clients open with "initialize". Since revision
// 2026-07-28 every request stands alone: it names its version in `_meta` and repeats the version, method
// and tool in HTTP headers, which must agree with the body.

const LEGACY = ['2025-11-25', '2025-06-18', '2025-03-26', '2024-11-05', '2024-10-07'];
const MODERN = ['2026-07-28'];
const VERSION_KEY = 'io.modelcontextprotocol/protocolVersion';
const SITE = 'https://miraitechnologies.net';
const MAX_BYTES = 65536;
const MAX_MESSAGES = 10;
const MAX_WORDS = 12; // of a search

ini_set('display_errors', '0');
ini_set('default_mimetype', ''); // an answer without a body has no content type
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Accept, Authorization, Content-Type, MCP-Protocol-Version, Mcp-Method, Mcp-Name, Mcp-Session-Id');
header('Access-Control-Max-Age: 86400');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    reply(204);
}
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    header('Allow: POST, OPTIONS');
    reply(405, failure(null, -32000, 'Method not allowed. This address answers MCP clients by POST; ' . SITE . '/.well-known/mcp/server-card.json describes it.'));
}

$raw = (string) file_get_contents('php://input', false, null, 0, MAX_BYTES + 1);
if (strlen($raw) > MAX_BYTES) {
    reply(413, failure(null, -32000, 'Request too large'));
}
$body = json_decode($raw, true, 32);
if (json_last_error() !== JSON_ERROR_NONE) {
    reply(400, failure(null, -32700, 'Parse error: Invalid JSON'));
}
$isBatch = is_array($body) && isset($body[0]);
$messages = $isBatch ? $body : [$body];
if (count($messages) > MAX_MESSAGES) {
    reply(400, failure(null, -32600, 'Too many messages in one request'));
}
try {
    $answers = [];
    foreach ($messages as $message) {
        [$status, $answer] = answerTo($message);
        if ($answer) {
            $answers[] = $answer;
        }
    }
} catch (Throwable $error) {
    error_log('mcp.php: ' . $error);
    reply(500, failure(null, -32603, 'Internal error'));
}
if (!$answers) {
    reply(202);
}
reply($isBatch ? 200 : $status, $isBatch ? $answers : $answers[0]);

// ── Protocol ──────────────────────────────────────────────────────────────────

function reply(int $status, ?array $body = null): void
{
    http_response_code($status);
    if ($body !== null) {
        header('Content-Type: application/json; charset=utf-8');
        echo json_encode($body, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE);
    }
    exit;
}

function failure($id, int $code, string $message, array $data = []): array
{
    return ['jsonrpc' => '2.0', 'id' => $id, 'error' => ['code' => $code, 'message' => $message] + ($data ? ['data' => $data] : [])];
}

/** The HTTP status and the JSON-RPC answer for one message; a notification has no answer. */
function answerTo($message): array
{
    $id = is_array($message) ? $message['id'] ?? null : null;
    if (!is_array($message) || ($message['jsonrpc'] ?? null) !== '2.0' || !is_string($message['method'] ?? null)) {
        return [400, failure(is_scalar($id) ? $id : null, -32600, 'Invalid Request')];
    }
    $method = $message['method'];
    $params = is_array($message['params'] ?? null) ? $message['params'] : [];
    $claimed = $params['_meta'][VERSION_KEY] ?? null;
    $header = $_SERVER['HTTP_MCP_PROTOCOL_VERSION'] ?? null;
    $isModern = $claimed !== null || in_array($header, MODERN, true);

    if (!array_key_exists('id', $message)) {
        return [202, null];
    }
    if ($isModern) {
        $problem = modernProblem($id, $method, $params, $claimed, $header);
        if ($problem) {
            return $problem;
        }
    } elseif ($header !== null && $method !== 'initialize' && !in_array($header, LEGACY, true)) {
        return [400, failure(null, -32000, "Bad Request: Unsupported protocol version: $header (supported versions: " . implode(', ', LEGACY) . ')')];
    }

    $server = site()->server;
    $self = ['name' => $server->name, 'title' => $server->title, 'version' => $server->version];
    $offer = ['capabilities' => ['tools' => new stdClass()], 'instructions' => $server->instructions];
    $lasting = $isModern ? ['ttlMs' => 3600000, 'cacheScope' => 'public'] : [];
    if ($method === 'tools/list') {
        $result = ['tools' => site()->tools] + $lasting;
    } elseif ($method === 'tools/call') {
        $name = is_string($params['name'] ?? null) ? $params['name'] : '';
        $result = callTool($name, is_array($params['arguments'] ?? null) ? $params['arguments'] : []);
        if ($result === null) {
            return [200, failure($id, -32602, "Tool $name not found")];
        }
    } elseif ($method === 'server/discover' && $isModern) {
        $result = ['supportedVersions' => MODERN] + $offer + $lasting;
    } elseif ($method === 'initialize' && !$isModern) {
        $wanted = $params['protocolVersion'] ?? null;
        $result = ['protocolVersion' => in_array($wanted, LEGACY, true) ? $wanted : LEGACY[0], 'serverInfo' => $self] + $offer;
    } elseif ($method === 'ping' && !$isModern) {
        $result = new stdClass();
    } else {
        return [$isModern ? 404 : 200, failure($id, -32601, 'Method not found')];
    }
    if ($isModern) {
        $result += ['resultType' => 'complete', '_meta' => ['io.modelcontextprotocol/serverInfo' => $self]];
    }
    return [200, ['jsonrpc' => '2.0', 'id' => $id, 'result' => $result]];
}

/** What is wrong with the version or the headers of a 2026-07-28 request, as its answer, or null. */
function modernProblem($id, string $method, array $params, $claimed, ?string $header): ?array
{
    if (!is_string($claimed)) {
        return [400, failure($id, -32602, "Invalid params: the MCP-Protocol-Version header names protocol revision $header, but the request is missing the required per-request envelope key(s): "
            . (isset($params['_meta']) ? VERSION_KEY : '_meta'))];
    }
    if ($header !== null && $header === $claimed && !in_array($claimed, MODERN, true)) {
        return [400, failure($id, -32022, "Unsupported protocol version: $claimed", ['supported' => MODERN, 'requested' => $claimed])];
    }
    $expected = ['MCP-Protocol-Version' => $claimed, 'Mcp-Method' => $method];
    if ($method === 'tools/call' && is_string($params['name'] ?? null)) {
        $expected['Mcp-Name'] = $params['name'];
    }
    foreach ($expected as $name => $value) {
        $sent = $_SERVER['HTTP_' . strtoupper(str_replace('-', '_', $name))] ?? null;
        if ($sent === null || trim($sent) !== $value) {
            $clash = $sent === null ? "the body names $value but the required $name header is absent" : "the body names $value but the $name header names $sent";
            return [400, failure($id, -32020, "Bad Request: the request headers and body disagree: $clash", ['mismatch' => ['header' => $sent ?? '(missing)', 'body' => $clash]])];
        }
    }
    return null;
}

// ── Tools ─────────────────────────────────────────────────────────────────────

/** data/agent.json: server, tools, categories and products (one list per page, see build_agent_files.mjs). */
function site(): stdClass
{
    static $site;
    return $site ?? $site = json_decode(file_get_contents(__DIR__ . '/data/agent.json'), false, 32, JSON_THROW_ON_ERROR);
}

function callTool(string $name, array $input): ?array
{
    foreach (site()->tools as $tool) {
        if ($tool->name !== $name) {
            continue;
        }
        $problem = inputProblem($tool->inputSchema, $input);
        if ($problem) {
            return toolError("Input validation error: Invalid arguments for tool $name: $problem");
        }
        switch ($name) {
            case 'search_products': return searchProducts($input);
            case 'get_product': return getProduct($input);
            case 'list_categories': return listCategories();
            case 'get_quote_link': return text('Quote form with the part filled in: ' . quoteLink($input['part_number'], $input['manufacturer'] ?? '', $input['quantity'] ?? null)
                . "\nNothing has been sent. The buyer opens the link, adds name and phone number and presses Send; Mirai Technologies replies within 24 hours.");
        }
    }
    return null;
}

/** The first argument that does not fit the tool's schema. Knows the keywords used in agentTools.json. */
function inputProblem(stdClass $schema, array $input): ?string
{
    foreach ($schema->required ?? [] as $key) {
        if (!isset($input[$key])) {
            return "$key is missing";
        }
    }
    foreach ($schema->properties as $key => $rule) {
        if (!isset($input[$key])) {
            continue;
        }
        $value = $input[$key];
        if ($rule->type === 'string') {
            $length = is_string($value) ? preg_match_all('/./us', trim($value)) : -1;
            $min = $rule->minLength ?? 0;
            if ($length < $min || $length > $rule->maxLength) {
                return "$key must be text of $min to $rule->maxLength characters";
            }
        } elseif ($rule->type === 'integer' && (!is_int($value) || $value < $rule->minimum || $value > $rule->maximum)) {
            return "$key must be a whole number from $rule->minimum to $rule->maximum";
        } elseif ($rule->type === 'boolean' && !is_bool($value)) {
            return "$key must be true or false";
        }
    }
    return null;
}

function text(string $text, array $structured = []): array
{
    return ['content' => [['type' => 'text', 'text' => $text]]] + ($structured ? ['structuredContent' => $structured] : []);
}

function toolError(string $text): array
{
    return text($text) + ['isError' => true];
}

function searchProducts(array $input): array
{
    $query = trim($input['query']);
    $category = trim($input['category'] ?? '');
    if ($category !== '' && !in_array($category, array_column(site()->categories, 'slug'), true)) {
        return toolError("There is no category \"$category\". list_categories gives the slugs.");
    }
    [$found, $isExact] = search($query, $category, $input['in_stock_only'] ?? false);
    if (!$found) {
        return text("No product on miraitechnologies.net matches \"$query\". Mirai Technologies can still quote a part that has no page: " . quoteLink($query),
            ['total' => 0, 'products' => []]);
    }
    $shown = array_map('product', array_slice($found, 0, $input['limit'] ?? 10));
    $total = count($found);
    $lines = [$isExact
        ? "$total " . ($total === 1 ? 'product matches' : 'products match') . " \"$query\"" . ($total > count($shown) ? '. The first ' . count($shown) . ':' : ':')
        : "Nothing matches every word of \"$query\". The closest listed products:"];
    foreach ($shown as $p) {
        $lines[] = "- $p[name]: " . ($p['availability'] === 'In Stock' ? 'In Stock, ' . ($p['price'] ?? 'price on request') : 'quoted on request') . ". id $p[id], $p[url]";
    }
    $lines[] = (array_column($shown, 'price') ? 'Prices are per piece for 1-9 pieces, plus 18% GST. ' : '') . 'Stock and price are confirmed with a quote.';
    return text(implode("\n", $lines), ['total' => $total, 'every_word_matches' => $isExact, 'products' => $shown]);
}

function product(array $row): array
{
    [$id, $part, $name, $maker, $package, $type, $status, $price] = $row;
    return array_filter([
        'id' => $id, 'part_number' => $part, 'name' => $name, 'manufacturer' => $maker, 'package' => $package,
        'type' => $type, 'availability' => $status, 'price' => $price, 'url' => SITE . "/product/$id",
    ]);
}

function getProduct(array $input): array
{
    // The id as search_products gives it, or the address of the page
    $id = preg_replace('~^(https?://(www\.)?miraitechnologies\.net)?/?(product/)?~i', '', trim($input['id']));
    foreach (site()->products as $row) {
        if ($row[0] === $id) {
            return text(file_get_contents(__DIR__ . "/_md/product/$id.md"));
        }
    }
    return toolError("There is no product \"$id\". search_products gives the ids.");
}

function listCategories(): array
{
    $categories = array_map(function ($c) {
        return ['slug' => $c->slug, 'name' => $c->name, 'products' => $c->count, 'url' => SITE . "/products/$c->slug"];
    }, site()->categories);
    $lines = array_map(function ($c) {
        return "- $c[name] ($c[slug]): $c[products] products, $c[url]";
    }, $categories);
    return text(implode("\n", $lines), ['categories' => $categories]);
}

function quoteLink(string $part, string $maker = '', ?int $quantity = null): string
{
    return SITE . '/contact?' . http_build_query(array_filter(['part' => trim($part), 'mfr' => trim($maker), 'qty' => $quantity]), '', '&', PHP_QUERY_RFC3986);
}

// ── Search ────────────────────────────────────────────────────────────────────

/** The products that match every word of the query, best first; if there are none, those that match most. */
function search(string $query, string $category, bool $inStockOnly): array
{
    $words = [];
    foreach (queryWords($query) as $word) {
        $words[] = [
            'code' => partCode($word),
            'patterns' => patterns($word),
            'hasNumber' => (bool) preg_match('/\d/', $word),
            'weight' => preg_match('/^\d.*(f|h|k|m|ohm)$/', $word) ? 2 : 1, // the value of a part counts more than its size or voltage
        ];
    }
    $needsNumber = in_array(true, array_column($words, 'hasNumber'), true);
    $hits = [];
    foreach (site()->products as $i => $row) {
        if (($category !== '' && !in_array($category, $row[9], true)) || ($inStockOnly && $row[6] !== 'In Stock')) {
            continue;
        }
        $part = partCode(normalize($row[1]));
        $text = " $part " . implode(' ', words("$row[2] $row[3] $row[4] $row[5] $row[8]")) . ' ';
        $matched = 0;
        $score = $row[6] === 'In Stock' ? 1 : 0;
        $isRelevant = !$needsNumber;
        foreach ($words as $word) {
            if ($part === $word['code']) {
                $score += 100;
            } elseif (isset($row[10]) && preg_match("~$row[10]~i", $word['code'])) {
                $score += 90;
            } elseif (isOrderCodeOf($part, $word['code'])) {
                $score += 5;
            } elseif (!isIn($text, $word['patterns'])) {
                continue;
            }
            $matched += $word['weight'];
            $isRelevant = $isRelevant || $word['hasNumber'];
        }
        if ($matched && $isRelevant) {
            $hits[$matched][] = [$score, -$i, $row];
        }
    }
    if (!$hits) {
        return [[], false];
    }
    $most = max(array_keys($hits));
    rsort($hits[$most]);
    return [array_column($hits[$most], 2), $most === array_sum(array_column($words, 'weight'))];
}

/** A part number without hyphens and maker's letters: SN74LS00N -> 74ls00n, HEF4013BP -> cd4013bp. */
function partCode(string $word): string
{
    return preg_replace(['/^(sn|cd|dm|hd|mc|mm|tc)(?=[57]4)/', '/^(hef|hcf|hcc|mc1|tc|bu)(?=4\d{3}(?!\d))/'], ['', 'cd'], str_replace('-', '', $word));
}

/** An order code is longer than the part number: IRFZ24NPBF for IRFZ24N, but not LM3501 for LM350. */
function isOrderCodeOf(string $part, string $code): bool
{
    return strlen($part) >= 5 && strpos($code, $part) === 0 && !ctype_digit(substr($code, strlen($part), 1));
}

/** Lower case, one spelling of the signs, and each unit joined to its number: "10 µF" -> "10uf". */
function normalize(string $text): string
{
    $text = strtolower(strtr($text, ['µ' => 'u', 'μ' => 'u', 'Ω' => 'ohm', 'Ω' => 'ohm', '×' => 'x', '–' => '-', '‑' => '-', '−' => '-']));
    $text = preg_replace(['/\bop ?amps?\b/', '/(\d)\s*volts?\b/', '/(\d)\s*amp(s|eres?)?\b/', '/(\d)\s*watts?\b/', '/ohms\b/', '/\bcase ([a-z])\b/'],
        ['op-amp', '$1v', '$1a', '$1w', 'ohm', 'case-$1'], $text);
    return preg_replace('/(\d)\s+(?=([pnum]?[fh]|[km]?ohm|[km]?[vaw]|[km]|[km]?hz|mm|pins?|%)(?![a-z0-9]))/', '$1', $text);
}

/** The words of a product, with each part of a hyphenated word: "TO-220" -> to-220, to220, to, 220. */
function words(string $text): array
{
    $words = [];
    // A slash separates words, except in a fraction such as 1/4W
    foreach (preg_split('~[\s,;:()\[\]"&+]+|(?<!\d)/|/(?!\d)~', normalize($text), -1, PREG_SPLIT_NO_EMPTY) as $word) {
        $words[] = $word;
        if (strpos($word, '-') !== false) {
            array_push($words, str_replace('-', '', $word), ...explode('-', $word));
        }
    }
    return array_unique($words);
}

function queryWords(string $query): array
{
    $words = preg_grep('/[a-z0-9]/', preg_split('~[\s,;:()\[\]"&+]+|(?<!\d)/|/(?!\d)~', normalize($query)));
    $filler = ['a', 'an', 'and', 'buy', 'chip', 'component', 'components', 'cost', 'datasheet', 'distributor', 'electronic', 'find', 'for', 'ic', 'ics',
        'in', 'india', 'maker', 'need', 'of', 'or', 'part', 'parts', 'price', 'prices', 'stock', 'supplier', 'the', 'type', 'value', 'with'];
    return array_slice(array_unique(array_diff($words, $filler) ?: $words), 0, MAX_WORDS);
}

/** Whether the words of a product hold a word of the query, or each part of a hyphenated one ("rail-to-rail"). */
function isIn(string $text, array $patterns): bool
{
    [$whole, $pieces] = $patterns;
    if (preg_match($whole, $text)) {
        return true;
    }
    foreach ($pieces as $piece) {
        if (!preg_match($piece, $text)) {
            return false;
        }
    }
    return count($pieces) > 1;
}

function patterns(string $word): array
{
    return [startsWith(spellings($word)), array_map(function ($piece) { return startsWith([$piece]); }, array_slice(array_filter(explode('-', $word), 'strlen'), 0, MAX_WORDS))];
}

/** Finds a word that starts in one of these ways. LM35 must not find LM358, 10mH not 10MHz and USB-C not every connector. */
function startsWith(array $spellings): string
{
    return '~ (' . implode('|', array_map(function ($spelling) {
        $isWhole = strlen($spelling) === 1 || preg_match('/^\d[\d.]*[pnum]?[fh]$/', $spelling);
        return preg_quote($spelling, '~') . ($isWhole ? '(?= )' : (ctype_digit(substr($spelling, -1)) ? '(?!\d)' : ''));
    }, $spellings)) . ')~';
}

/** Other ways to write a word: 0.1uf = 100nf, 4k7 = 4.7k, 500ma = 0.5a, 0.25w = 1/4w, resistors = resistor. */
function spellings(string $word): array
{
    $all = [$word, str_replace('-', '', $word)];
    if (preg_match('/^[a-z-]{4,}s$/', $word)) {
        array_push($all, substr($word, 0, -1), preg_replace('/(?<=ch|sh|x)es$/', '', $word));
    }
    $value = preg_replace(['/^(\d+)([kmu])(\d+)(?=[fh]?$)/', '/^(\d+)r(\d+)$/', '/^(\d+(?:\.\d+)?)r$/', '/^(\d.*[km])ohm$/'], ['$1.$3$2', '$1.$2ohm', '$1ohm', '$1'], $word);
    $all[] = $value;
    if (preg_match('/^(\d+(?:\.\d+)?)([pnum]?)([fh])$/', $value, $m) || preg_match('/^(\d+(?:\.\d+)?)(m?)(a)$/', $value, $m)) {
        $scale = ['p' => 1e-12, 'n' => 1e-9, 'u' => 1e-6, 'm' => 1e-3, '' => 1];
        foreach ($scale as $prefix => $size) {
            $number = rtrim(rtrim(sprintf('%.4f', $m[1] * $scale[$m[2]] / $size), '0'), '.');
            if ($number !== '0' && strlen($number) <= 8) {
                $all[] = $number . $prefix . $m[3];
            }
        }
    }
    $fractions = ['0.1w' => '1/10w', '0.125w' => '1/8w', '0.25w' => '1/4w', '0.5w' => '1/2w'];
    $all[] = $fractions[$word] ?? (array_search($word, $fractions, true) ?: $word);
    return array_unique($all);
}
