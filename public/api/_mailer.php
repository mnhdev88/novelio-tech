<?php
// ─────────────────────────────────────────────────────────────────────────────
// Shared outgoing mail: every email the site's PHP sends goes through
// nv_send_mail() in this file.
//
// WHY SMTP AND NOT mail()
//
// noveliotech.com's mail is Google Workspace (MX -> smtp.google.com) and its SPF
// record only authorises Google and Mailgun. PHP mail() hands the message to the
// web host's own mail server, which is in neither, so every message failed SPF,
// carried no Google DKIM signature, and was a spam-folder candidate at best.
// Logging in to smtp.gmail.com as info@noveliotech.com with a Google APP PASSWORD
// means the mail genuinely leaves through Google, and SPF and DKIM both pass.
//
// CREDENTIALS
//
// Never in this repo. Loaded, in order, from:
//   1. env vars MAIL_SMTP_USER / MAIL_SMTP_PASS (and optional MAIL_SMTP_HOST,
//      MAIL_SMTP_PORT, MAIL_FROM_NAME);
//   2. novelio-mail-credentials.php ONE level above public_html — the same place
//      as the PayPal / Razorpay / admin credential files;
//   3. mail-credentials.local.php next to this file (local dev, gitignored).
// See mail-credentials.example.php for the template.
//
// FALLBACK
//
// With no credentials, or if the SMTP conversation fails (wrong password, the
// host blocking the port, Google refusing), the message goes out through mail()
// exactly as before and the reason is written to the PHP error log. A lead must
// never be lost because the better route was unavailable.
//
// No library: one SMTP conversation with STARTTLS and AUTH LOGIN is ~100 lines,
// which is less to audit than vendoring PHPMailer into a site with no Composer.
// ─────────────────────────────────────────────────────────────────────────────

if (!function_exists('nv_send_mail')) {

/** Default recipient for every internal notification (leads, payments, audits). */
if (!defined('NV_NOTIFY_EMAIL')) define('NV_NOTIFY_EMAIL', 'info@noveliotech.com');

function nv_mail_env($key) {
    $v = getenv($key);
    if ($v === false || $v === '') $v = $_SERVER[$key] ?? ($_ENV[$key] ?? '');
    return ($v === false || $v === null) ? '' : (string) $v;
}

/** Resolved settings, loaded once per request. */
function nv_mail_config() {
    static $cfg = null;
    if ($cfg !== null) return $cfg;

    foreach (['MAIL_SMTP_USER', 'MAIL_SMTP_PASS', 'MAIL_SMTP_HOST', 'MAIL_SMTP_PORT', 'MAIL_FROM_EMAIL', 'MAIL_FROM_NAME'] as $k) {
        $v = nv_mail_env($k);
        if ($v !== '' && !defined($k)) define($k, $v);
    }

    if (!defined('MAIL_SMTP_PASS')) {
        $docroot = !empty($_SERVER['DOCUMENT_ROOT']) ? $_SERVER['DOCUMENT_ROOT'] : dirname(__DIR__);
        foreach ([
            dirname($docroot) . '/novelio-mail-credentials.php',
            __DIR__ . '/mail-credentials.local.php',
        ] as $f) {
            if (is_file($f)) { require $f; break; }
        }
    }

    $user = defined('MAIL_SMTP_USER') ? trim(MAIL_SMTP_USER) : '';
    // Google shows app passwords in four groups of four; the spaces are display
    // only. Copying from that dialog can bring non-breaking spaces along, so strip
    // every kind of whitespace, not just ASCII spaces.
    $pass = defined('MAIL_SMTP_PASS') ? preg_replace('/[\s\x{00A0}\x{2000}-\x{200B}\x{202F}\x{FEFF}]+/u', '', MAIL_SMTP_PASS) : '';
    if (strpos((string) $pass, 'PASTE_') === 0) $pass = '';   // template placeholder = not configured

    // The From address defaults to the login. Set MAIL_FROM_EMAIL when the login
    // is a different Workspace user and info@ is that user's alias; Gmail keeps
    // the alias as From only if it is listed under the user's "Send mail as".
    $from = defined('MAIL_FROM_EMAIL') ? trim(MAIL_FROM_EMAIL) : $user;
    if (!filter_var($from, FILTER_VALIDATE_EMAIL)) $from = 'info@noveliotech.com';

    $cfg = [
        'host'      => defined('MAIL_SMTP_HOST') ? MAIL_SMTP_HOST : 'smtp.gmail.com',
        'port'      => defined('MAIL_SMTP_PORT') ? (int) MAIL_SMTP_PORT : 587,
        'user'      => $user,
        'pass'      => (string) $pass,
        'from'      => $from,
        'from_name' => defined('MAIL_FROM_NAME') ? MAIL_FROM_NAME : 'Novelio Technologies',
    ];
    $cfg['smtp'] = $cfg['user'] !== '' && $cfg['pass'] !== '';
    return $cfg;
}

/**
 * Send one email. Options:
 *   to        (required) recipient address
 *   subject   (required)
 *   text      (required) plain-text body
 *   html      optional HTML body; sent as multipart/alternative with the text
 *   reply_to  optional Reply-To address
 *   from_name optional display name (the address is always the SMTP mailbox)
 *   headers   optional extra headers, ['Name' => 'value']
 *
 * Returns true when a server accepted the message.
 */
function nv_send_mail(array $o) {
    $cfg = nv_mail_config();
    $m = nv_mail_build($o, $cfg);
    if ($m === null) return false;
    [$to, $subject, $headers, $body] = $m;

    if ($cfg['smtp']) {
        $err = nv_smtp_send($cfg, $to, $subject, $headers, $body);
        if ($err === null) return true;
        @error_log('[mail] SMTP send to ' . $to . ' failed, falling back to mail(): ' . $err);
    }

    // mail() takes To and Subject separately and the rest as a header block.
    $lines = [];
    foreach ($headers as $k => $v) $lines[] = $k . ': ' . $v;
    $ok = @mail($to, $subject, $body, implode("\r\n", $lines), '-f' . $cfg['from']);
    if (!$ok) @error_log('[mail] mail() could not send to ' . $to);
    return (bool) $ok;
}

/** Compose the message: [to, encoded subject, headers, body], or null if `to` is invalid. */
function nv_mail_build(array $o, array $cfg) {
    $to = nv_mail_clean($o['to'] ?? '');
    if (!filter_var($to, FILTER_VALIDATE_EMAIL)) return null;

    $replyTo = nv_mail_clean($o['reply_to'] ?? '');
    if ($replyTo !== '' && !filter_var($replyTo, FILTER_VALIDATE_EMAIL)) $replyTo = '';

    $subject = nv_mail_encode_header(nv_mail_clean($o['subject'] ?? ''));
    $fromName = nv_mail_clean($o['from_name'] ?? $cfg['from_name']);
    $from = nv_mail_encode_name($fromName) . ' <' . $cfg['from'] . '>';
    $domain = substr(strrchr($cfg['from'], '@'), 1) ?: 'noveliotech.com';

    $headers = [
        'From'       => $from,
        'Date'       => date('r'),
        'Message-ID' => '<' . bin2hex(random_bytes(16)) . '@' . $domain . '>',
        'MIME-Version' => '1.0',
    ];
    if ($replyTo !== '') $headers['Reply-To'] = $replyTo;
    foreach (($o['headers'] ?? []) as $k => $v) {
        $headers[nv_mail_clean($k)] = nv_mail_clean($v);
    }

    // Base64 for every part: long HTML lines would otherwise break SMTP's 998
    // character limit, and it is safe for any UTF-8 in names and messages.
    $text = (string) ($o['text'] ?? '');
    $html = (string) ($o['html'] ?? '');
    if ($html !== '') {
        $b = 'nv-' . bin2hex(random_bytes(12));
        $headers['Content-Type'] = 'multipart/alternative; boundary="' . $b . '"';
        $body = "--$b\r\n" . nv_mail_part('text/plain', $text)
              . "--$b\r\n" . nv_mail_part('text/html', $html)
              . "--$b--\r\n";
    } else {
        $headers['Content-Type'] = 'text/plain; charset=UTF-8';
        $headers['Content-Transfer-Encoding'] = 'base64';
        $body = nv_mail_b64($text);
    }

    return [$to, $subject, $headers, $body];
}

/** One MIME part, base64-encoded. */
function nv_mail_part($type, $content) {
    return "Content-Type: $type; charset=UTF-8\r\n"
         . "Content-Transfer-Encoding: base64\r\n\r\n"
         . nv_mail_b64($content) . "\r\n";
}

function nv_mail_b64($s) {
    $s = preg_replace("/\r\n|\r|\n/", "\r\n", (string) $s);
    return rtrim(chunk_split(base64_encode($s), 76, "\r\n"), "\r\n") . "\r\n";
}

/** Strip CR/LF so no caller-supplied value can inject a header. */
function nv_mail_clean($s) {
    return trim(str_replace(["\r", "\n"], ' ', (string) $s));
}

function nv_mail_encode_header($s) {
    return preg_match('/[\x80-\xFF]/', $s) ? '=?UTF-8?B?' . base64_encode($s) . '?=' : $s;
}

function nv_mail_encode_name($s) {
    if (preg_match('/[\x80-\xFF]/', $s)) return '=?UTF-8?B?' . base64_encode($s) . '?=';
    return '"' . str_replace(['"', '\\'], '', $s) . '"';
}

// ── SMTP ─────────────────────────────────────────────────────────────────────

/** Returns null on success, or a short reason (never containing the password). */
function nv_smtp_send(array $cfg, $to, $subject, array $headers, $body) {
    $port = $cfg['port'];
    // 465 is TLS from the first byte; 587 (and 25) start plain and upgrade.
    $implicit = $port === 465;
    $ctx = stream_context_create(['ssl' => [
        'verify_peer' => true, 'verify_peer_name' => true, 'peer_name' => $cfg['host'],
    ]]);
    $fp = @stream_socket_client(
        ($implicit ? 'ssl://' : 'tcp://') . $cfg['host'] . ':' . $port,
        $errno, $errstr, 10, STREAM_CLIENT_CONNECT, $ctx
    );
    if (!$fp) return "connect to {$cfg['host']}:$port failed ($errno $errstr)";
    stream_set_timeout($fp, 20);

    try {
        nv_smtp_expect($fp, 220);
        $ehlo = 'EHLO ' . nv_smtp_helo_name();
        nv_smtp_cmd($fp, $ehlo, 250);

        if (!$implicit) {
            nv_smtp_cmd($fp, 'STARTTLS', 220);
            $method = STREAM_CRYPTO_METHOD_TLSv1_2_CLIENT;
            if (defined('STREAM_CRYPTO_METHOD_TLSv1_3_CLIENT')) $method |= STREAM_CRYPTO_METHOD_TLSv1_3_CLIENT;
            if (!@stream_socket_enable_crypto($fp, true, $method)) throw new RuntimeException('TLS handshake failed');
            nv_smtp_cmd($fp, $ehlo, 250);
        }

        nv_smtp_cmd($fp, 'AUTH LOGIN', 334);
        nv_smtp_cmd($fp, base64_encode($cfg['user']), 334, 'AUTH username');
        nv_smtp_cmd($fp, base64_encode($cfg['pass']), 235, 'AUTH password');

        nv_smtp_cmd($fp, 'MAIL FROM:<' . $cfg['from'] . '>', 250);
        nv_smtp_cmd($fp, 'RCPT TO:<' . $to . '>', [250, 251]);
        nv_smtp_cmd($fp, 'DATA', 354);

        $msg = 'To: ' . $to . "\r\nSubject: " . $subject . "\r\n";
        foreach ($headers as $k => $v) $msg .= $k . ': ' . $v . "\r\n";
        $msg .= "\r\n" . $body;
        // Dot-stuffing: a line that starts with "." gets a second one.
        $msg = preg_replace('/^\./m', '..', $msg);
        nv_smtp_write($fp, rtrim($msg, "\r\n") . "\r\n.\r\n");
        nv_smtp_expect($fp, 250, 'message body');

        @fwrite($fp, "QUIT\r\n");
        return null;
    } catch (RuntimeException $e) {
        return $e->getMessage();
    } finally {
        @fclose($fp);
    }
}

function nv_smtp_helo_name() {
    $h = $_SERVER['SERVER_NAME'] ?? '';
    return preg_match('/^[A-Za-z0-9.-]+$/', $h) ? $h : 'noveliotech.com';
}

/** Send a command and check the reply. $label replaces the command in errors. */
function nv_smtp_cmd($fp, $line, $expect, $label = null) {
    nv_smtp_write($fp, $line . "\r\n");
    nv_smtp_expect($fp, $expect, $label ?? $line);
}

function nv_smtp_write($fp, $data) {
    $len = strlen($data);
    for ($done = 0; $done < $len; $done += $n) {
        $n = @fwrite($fp, substr($data, $done));
        if ($n === false || $n === 0) throw new RuntimeException('connection lost while writing');
    }
}

/** Read a (possibly multi-line) reply and require one of the expected codes. */
function nv_smtp_expect($fp, $expect, $after = 'greeting') {
    $reply = '';
    while (($line = fgets($fp, 1024)) !== false) {
        $reply .= $line;
        if (strlen($line) < 4 || $line[3] !== '-') break;   // "250 " ends, "250-" continues
    }
    if ($reply === '') {
        $meta = stream_get_meta_data($fp);
        throw new RuntimeException(($meta['timed_out'] ? 'timed out' : 'no reply') . " after $after");
    }
    $code = (int) substr($reply, 0, 3);
    if (!in_array($code, (array) $expect, true)) {
        throw new RuntimeException("after $after: " . trim(preg_replace('/\s+/', ' ', $reply)));
    }
    return $reply;
}

} // function_exists
