<?php
// ─────────────────────────────────────────────────────────────────────────────
// Check the outgoing-mail setup. Admin only.
//
//   GET                -> which settings are in effect (never the password)
//   GET ?send=1        -> send a test message to ADMIN_NOTIFY_EMAIL over SMTP and
//                         report Google's exact reply if it fails
//
// It calls the SMTP sender directly rather than nv_send_mail(), so a failure is
// shown here instead of being hidden by the mail() fallback.
// ─────────────────────────────────────────────────────────────────────────────

require_once __DIR__ . '/_lib.php';
require_once dirname(__DIR__) . '/_mailer.php';

a_method(['GET']);
a_require('users.manage');

$cfg = nv_mail_config();
$out = [
    'smtp_configured' => $cfg['smtp'],
    'host'            => $cfg['host'],
    'port'            => $cfg['port'],
    'user'            => $cfg['user'],
    // Length only, never the value: a Google app password is 16 letters, so any
    // other number means it was copied wrong.
    'pass_length'     => strlen($cfg['pass']),
    'from'            => $cfg['from'],
    'notify_to'       => ADMIN_NOTIFY_EMAIL,
    'openssl'         => extension_loaded('openssl'),
];

if (($_GET['send'] ?? '') === '1') {
    if (!$cfg['smtp']) {
        $out['sent'] = false;
        $out['error'] = 'No SMTP credentials found. Upload novelio-mail-credentials.php above public_html.';
    } else {
        [$to, $subject, $headers, $body] = nv_mail_build([
            'to'      => ADMIN_NOTIFY_EMAIL,
            'subject' => 'Website mail test',
            'text'    => "This is a test from " . ($_SERVER['HTTP_HOST'] ?? 'the website')
                       . " sent at " . date('r') . " through " . $cfg['host'] . ':' . $cfg['port'] . ".\n\n"
                       . "If it arrived, lead and payment notifications will arrive too.",
        ], $cfg);
        $err = nv_smtp_send($cfg, $to, $subject, $headers, $body);
        $out['sent'] = $err === null;
        if ($err !== null) $out['error'] = $err;
    }
}

a_respond($out);
