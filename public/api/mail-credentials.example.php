<?php
// ─────────────────────────────────────────────────────────────────────────────
// Outgoing mail (Google SMTP), credentials TEMPLATE. Do NOT put the real app
// password in this file: it ships publicly. Copy its contents into a file named
//
//     novelio-mail-credentials.php
//
// and upload THAT one level ABOVE public_html (the same folder as
// novelio-admin-credentials.php), so it is never web-accessible and never
// wiped by the FTPS mirror deploy.
//
// For LOCAL development only you may instead save it next to this file as
// `mail-credentials.local.php` (gitignored).
//
// GETTING THE APP PASSWORD
//   1. Sign in to Google as info@noveliotech.com.
//   2. myaccount.google.com -> Security -> turn on 2-Step Verification
//      (app passwords do not exist without it).
//   3. myaccount.google.com/apppasswords -> name it "noveliotech.com website"
//      -> Create. Copy the 16-character password Google shows; it is shown once.
//   If the App passwords page says the setting is unavailable, a Workspace admin
//   has to allow it (admin.google.com -> Security), or 2-Step Verification is off.
//
// TESTING
//   Signed in to /admin as an admin, open /api/admin/mail-test.php?send=1. It
//   sends a test message to the notification address and shows the exact SMTP
//   error if Google refuses.
//
// Revoking: delete the app password at myaccount.google.com/apppasswords. The
// site falls back to PHP mail() until a new one is set here.
// ─────────────────────────────────────────────────────────────────────────────

define('MAIL_SMTP_USER', 'info@noveliotech.com');
define('MAIL_SMTP_PASS', 'PASTE_YOUR_16_CHARACTER_APP_PASSWORD_HERE');

// If info@ is an ALIAS of another Workspace user rather than its own account,
// log in as that user (MAIL_SMTP_USER + their app password) and keep info@ as
// the From address here:
// define('MAIL_FROM_EMAIL', 'info@noveliotech.com');

// Optional overrides:
// Port 587 (STARTTLS) is the default. If the host blocks it, try 465 (SSL).
// define('MAIL_SMTP_PORT', 465);
// define('MAIL_SMTP_HOST', 'smtp.gmail.com');
// Display name on outgoing mail.
// define('MAIL_FROM_NAME', 'Novelio Technologies');
