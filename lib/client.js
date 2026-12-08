window.__ModuleLoader__.load({id:"dsh-antigravity",factory:require=>{
var module={exports:{}};var exports=module.exports;
/**
 * dsh-antigravity — browser client.
 * پنل و ویجت وضعیت و احراز هویت حساب Google Antigravity در DSH
 */
const React = require('react')
const { useCallback, useEffect, useState } = React
/**
 * dsh-antigravity — دیکشنری رابط کاربری.
 *
 * کلید هر مدخل، خودِ رشتهٔ فارسی است؛ این کار مهاجرت را مکانیکی و بی‌خطر می‌کند.
 * - FA_DICT همانی است (key === value).
 * - EN_DICT ترجمهٔ انگلیسی.
 * - AR_DICT ترجمهٔ عربی فصیح.
 * هر سه باید دقیقاً همان مجموعه کلید را داشته باشند و جای‌نگهدارهایی مثل
 * {status} / {error} / {count} عیناً در مقادیر انگلیسی و عربی بمانند.
 *
 * دو رشتهٔ فارسی در index.js عمداً در این دیکشنری نیستند، چون «متن رابط کاربری»
 * نیستند و ترجمه‌شدن‌شان رفتار را می‌شکند:
 *   - سلکتور CSS برای یافتن دکمهٔ تنظیمات DSH
 *   - متنی که برای یافتن دکمهٔ «ویرایش» در DOM خودِ DSH مقایسه می‌شود
 * آن دو با escape یونیکد نوشته شده‌اند تا با زبان فعال DSH قاطی نشوند.
 */

const EN_DICT = {
  'مسیر دستی ذخیره‌شده': 'Saved manual path',
  'متغیر محیطی': 'Environment variable',
  'متغیر PATH': 'PATH variable',
  'مسیرهای رایج نصب': 'Common install paths',
  'پاسخ نامعتبر از سرور ({status})': 'Invalid response from the server ({status})',
  'ارتباط با سرور برقرار نشد': 'Could not reach the server',
  'کپی خودکار ممکن نشد؛ متن را دستی انتخاب و کپی کنید.':
    'Automatic copy failed; select the text and copy it manually.',
  'لطفاً مسیر فایل اجرایی را وارد کنید.': 'Please enter the executable path.',
  'مسیر CLI ذخیره و تایید شد.': 'CLI path saved and verified.',
  'ذخیرهٔ مسیر ناموفق بود ({status})': 'Saving the path failed ({status})',
  '🧩 تشخیص CLI (Antigravity / agy)': '🧩 CLI detection (Antigravity / agy)',
  'نصب است ✓': 'Installed ✓',
  'نصب نیست ✗': 'Not installed ✗',
  'در حال بررسی...': 'Checking...',
  '🔄 بررسی دوباره': '🔄 Check again',
  'بررسی CLI ممکن نشد: {error}': 'CLI check failed: {error}',
  'در حال جست‌وجوی CLI روی این سیستم...': 'Searching for the CLI on this system...',
  'مسیر فایل اجرایی:': 'Executable path:',
  'نسخه:': 'Version:',
  'نامشخص': 'Unknown',
  'منبع تشخیص:': 'Detection source:',
  'CLI آنتی‌گرویتی (agy) روی این سیستم پیدا نشد. می‌توانید دستور نصب را کپی کنید و خودتان اجرا کنید، یا مسیر فایل اجرایی را پایین وارد کنید.':
    'The Antigravity CLI (agy) was not found on this system. You can copy the install command and run it yourself, or enter the executable path below.',
  'راهنمای نصب (فقط نمایش — این پنل هیچ دستوری اجرا نمی‌کند):':
    'Install instructions (display only — this panel never runs commands):',
  '✅ کپی شد': '✅ Copied',
  '📋 کپی دستور نصب': '📋 Copy install command',
  '📖 مستندات نصب': '📖 Install documentation',
  '{count} مسیر بررسی شد': '{count} paths checked',
  'مسیرهای بررسی‌شده ({count})': 'Checked paths ({count})',
  'مسیر دستی فایل اجرایی CLI': 'Manual CLI executable path',
  'در حال ذخیره...': 'Saving...',
  'ذخیره': 'Save',
  'مسیر باید مطلق باشد و به یک فایل اجرایی موجود اشاره کند. پس از ذخیره، وضعیت دوباره بررسی می‌شود.':
    'The path must be absolute and point to an existing executable. After saving, the status is checked again.',
  'خواندن مدل‌ها ناموفق بود': 'Reading the models failed',
  'خروج انجام شد': 'Signed out',
  'خطا در تغییر وضعیت': 'Failed to change the status',
  '✅ لینک ورود گوگل آماده شد. لطفاً روی دکمهٔ آبی زیر کلیک کنید یا لینک را کپی نمایید.':
    '✅ The Google sign-in link is ready. Please click the blue button below or copy the link.',
  'خطا در دریافت آدرس ورود گوگل': 'Failed to get the Google sign-in URL',
  '✅ ورود با موفقیت انجام شد! حساب Antigravity فعال است.':
    '✅ Signed in successfully! The Antigravity account is active.',
  'کد احراز هویت نامعتبر است یا منقضی شده.':
    'The authorization code is invalid or has expired.',
  'مدیریت اتصال Google Antigravity': 'Google Antigravity connection',
  'تامین هوش، استدلال و مدل‌های ایجنت‌های DSH از طریق Antigravity CLI و تونل امن Xray.':
    "Powering DSH agents' intelligence, reasoning and models through the Antigravity CLI and a secure Xray tunnel.",
  'بروزرسانی وضعیت': 'Refresh status',
  'برای لغو کامل دسترسی این برنامه در گوگل: ':
    "To fully revoke this app's access in Google: ",
  'وضعیت اتصال به هوش Antigravity': 'Antigravity intelligence connection status',
  '✅ فعال در منوی مدل‌های چت (کلیک برای غیرفعال)':
    '✅ Enabled in the chat model menu (click to disable)',
  '⛔ غیرفعال در منوی مدل‌های چت (کلیک برای فعال)':
    '⛔ Disabled in the chat model menu (click to enable)',
  'فهرست مدل‌ها را از خود سرویس آنتیگرویتی می‌خواند':
    'Reads the model list from the Antigravity service itself',
  '🔄 به‌روزرسانی مدل‌ها از سرویس': '🔄 Refresh models from the service',
  'خروج از حساب': 'Sign out',
  'متصل و آماده استفاده': 'Connected and ready to use',
  'نیاز به احراز هویت': 'Authentication required',
  'حساب متصل گوگل:': 'Connected Google account:',
  'مسیر تونل و پراکسی سرور:': 'Tunnel and server proxy:',
  'مدل‌های دردسترس:': 'Available models:',
  'نیاز به ورود برای نمایش': 'Sign in to view',
  'سرویس‌دهنده:': 'Provider:',
  'از DSH خارج شدید و مدل‌ها از منوی چت برداشته شدند. اما توکن همچنان روی سرویس میزبان (پل) باقی است، چون آن سرویس اندپوینت خروج ندارد. برای لغو کامل، همین حالا ورود تازه بزنید (توکن قدیمی بازنویسی می‌شود) یا از ':
    'You signed out of DSH and the models were removed from the chat menu. But the token still remains on the host (bridge) service, because that service has no sign-out endpoint. To revoke it fully, sign in again right now (the old token is overwritten) or use ',
  ' دسترسی برنامه را لغو کنید.': " to revoke the app's access.",
  'ورود به حساب گوگل (OAuth Sign-In)': 'Sign in to a Google account (OAuth Sign-In)',
  'برای اتصال، روی دکمهٔ زیر کلیک کنید تا لینک ورود گوگل ساخته شود:':
    'To connect, click the button below to create the Google sign-in link:',
  'در حال ایجاد لینک ورود امن...': 'Creating a secure sign-in link...',
  '🔑 ۱. دریافت لینک ورود به حساب Google': '🔑 1. Get the Google account sign-in link',
  '🚀 کلیک کنید: باز کردن صفحه ورود گوگل در پنجره جدید':
    '🚀 Click here: open the Google sign-in page in a new window',
  'اگر پاپ‌آپ مرورگر باز نشد، آدرس زیر را کپی کرده و در تب دیگری باز کنید:':
    'If the browser pop-up did not open, copy the address below and open it in another tab:',
  '✅ کپی شد!': '✅ Copied!',
  '📋 کپی لینک': '📋 Copy link',
  '۲. کد اعتبارسنجی (Authorization Code) دریافتی از گوگل را اینجا وارد کنید:':
    '2. Enter the authorization code you received from Google here:',
  'کد تایید Google (مثلاً 4/0A...)': 'Google authorization code (e.g. 4/0A...)',
  'در حال ثبت...': 'Submitting...',
  'تایید و اتصال به Antigravity': 'Confirm and connect to Antigravity',
  '✅ سیستم کاملاً آماده است': '✅ The system is fully ready',
  'ایجنت‌های DSH اکنون بدون هزینه API و مستقیماً از طریق Antigravity و اینترنت آزاد سرور فعالیت می‌کنند.':
    "DSH agents now work without API cost, directly through Antigravity and the server's free internet.",
  'Antigravity: متصل': 'Antigravity: connected',
  'Antigravity: نیاز به ورود (کلیک کنید)': 'Antigravity: sign-in required (click)',
  'اتصال Antigravity': 'Antigravity connection',

  // ── پیام‌های نیمهٔ میزبان (src/host/index.js) ──────────────────────────
  // میزبان هیچ سرویس زبان ندارد و همیشه فارسی برمی‌گرداند؛ این‌ها همان
  // رشته‌ها هستند تا نیمهٔ مرورگر بتواند پیش از نمایش ترجمه‌شان کند.
  'Antigravity (گوگل)': 'Antigravity (Google)',
  'سرویس مدل‌ها را نداد (HTTP {status})':
    'The service did not return models (HTTP {status})',
  'configEditor در دسترس نیست': 'configEditor is not available',
  'ردیف llm-pi-ai در این پروفایل نیست':
    'The llm-pi-ai row is missing from this profile',
  'Google Antigravity را از https://antigravity.google/download/ نصب کن — agy.exe را در %LOCALAPPDATA%\\agy\\bin می‌گذارد. همان پوشه را به PATH اضافه کن یا AGY_HOME را روی ریشهٔ نصب بگذار.':
    'Install Google Antigravity from https://antigravity.google/download/ — it places agy.exe under %LOCALAPPDATA%\\agy\\bin. Add that folder to PATH, or set AGY_HOME to the install root.',
  'Google Antigravity را از https://antigravity.google/download/ برای سیستم‌عاملت نصب کن، سپس باینری agy را روی PATH بگذار (یا AGY_HOME را تنظیم کن) و اجراپذیرش کن: chmod +x agy':
    'Install Google Antigravity from https://antigravity.google/download/ for your platform, then put the agy binary on PATH (or set AGY_HOME) and make it executable with: chmod +x agy',
  'مسیر خالی است': 'The path is empty',
  'مسیر شامل کاراکتر غیرمجاز است':
    'The path contains a forbidden character',
  'مسیر باید مطلق باشد': 'The path must be absolute',
  'فایل اجراپذیر پیدا نشد: {path}': 'Executable not found: {path}',
  'ذخیرهٔ مسیر ممکن نشد': 'Could not save the path',
  'مدل‌های Antigravity فعال شدند (فهرست تازه از سرویس خوانده نشد؛ از دکمهٔ «به‌روزرسانی مدل‌ها» استفاده کنید).':
    'Antigravity models were enabled (a fresh list could not be read from the service; use the "Refresh models" button).',
  '{count} مدل واقعی از سرویس آنتی‌گرویتی خوانده و فعال شد.':
    '{count} real models were read from the Antigravity service and enabled.',
  'مدل‌های Antigravity غیرفعال شدند و از لیست انتخابگر چت حذف گردیدند.':
    'Antigravity models were disabled and removed from the chat model picker.',
  '{count} مدل از سرویس خوانده و ثبت شد.':
    '{count} models were read from the service and registered.',
  'خواندن مدل‌ها ناموفق بود: {error}': 'Reading the models failed: {error}',
  'از حساب خارج شدید و مدل‌ها از DSH برداشته شدند.':
    'You signed out and the models were removed from DSH.',
  'حساب از DSH قطع شد و مدل‌ها از لیست برداشته شدند. توکن روی سرویس میزبان باقی می‌ماند؛ برای لغو کامل دسترسی، از myaccount.google.com/permissions استفاده کنید.':
    'The account was disconnected from DSH and the models were removed from the list. The token remains on the host service; to revoke access fully, use myaccount.google.com/permissions.',
  'عدم ارتباط با پل آنتی‌گرویتی ({url}): {message}':
    'No connection to the Antigravity bridge ({url}): {message}',
  'dsh-antigravity: پلاگین فعال شد (پل اتصال: %s)':
    'dsh-antigravity: plugin activated (bridge: %s)'
}

const FA_DICT = {
  'مسیر دستی ذخیره‌شده': 'مسیر دستی ذخیره‌شده',
  'متغیر محیطی': 'متغیر محیطی',
  'متغیر PATH': 'متغیر PATH',
  'مسیرهای رایج نصب': 'مسیرهای رایج نصب',
  'پاسخ نامعتبر از سرور ({status})': 'پاسخ نامعتبر از سرور ({status})',
  'ارتباط با سرور برقرار نشد': 'ارتباط با سرور برقرار نشد',
  'کپی خودکار ممکن نشد؛ متن را دستی انتخاب و کپی کنید.':
    'کپی خودکار ممکن نشد؛ متن را دستی انتخاب و کپی کنید.',
  'لطفاً مسیر فایل اجرایی را وارد کنید.': 'لطفاً مسیر فایل اجرایی را وارد کنید.',
  'مسیر CLI ذخیره و تایید شد.': 'مسیر CLI ذخیره و تایید شد.',
  'ذخیرهٔ مسیر ناموفق بود ({status})': 'ذخیرهٔ مسیر ناموفق بود ({status})',
  '🧩 تشخیص CLI (Antigravity / agy)': '🧩 تشخیص CLI (Antigravity / agy)',
  'نصب است ✓': 'نصب است ✓',
  'نصب نیست ✗': 'نصب نیست ✗',
  'در حال بررسی...': 'در حال بررسی...',
  '🔄 بررسی دوباره': '🔄 بررسی دوباره',
  'بررسی CLI ممکن نشد: {error}': 'بررسی CLI ممکن نشد: {error}',
  'در حال جست‌وجوی CLI روی این سیستم...': 'در حال جست‌وجوی CLI روی این سیستم...',
  'مسیر فایل اجرایی:': 'مسیر فایل اجرایی:',
  'نسخه:': 'نسخه:',
  'نامشخص': 'نامشخص',
  'منبع تشخیص:': 'منبع تشخیص:',
  'CLI آنتی‌گرویتی (agy) روی این سیستم پیدا نشد. می‌توانید دستور نصب را کپی کنید و خودتان اجرا کنید، یا مسیر فایل اجرایی را پایین وارد کنید.':
    'CLI آنتی‌گرویتی (agy) روی این سیستم پیدا نشد. می‌توانید دستور نصب را کپی کنید و خودتان اجرا کنید، یا مسیر فایل اجرایی را پایین وارد کنید.',
  'راهنمای نصب (فقط نمایش — این پنل هیچ دستوری اجرا نمی‌کند):':
    'راهنمای نصب (فقط نمایش — این پنل هیچ دستوری اجرا نمی‌کند):',
  '✅ کپی شد': '✅ کپی شد',
  '📋 کپی دستور نصب': '📋 کپی دستور نصب',
  '📖 مستندات نصب': '📖 مستندات نصب',
  '{count} مسیر بررسی شد': '{count} مسیر بررسی شد',
  'مسیرهای بررسی‌شده ({count})': 'مسیرهای بررسی‌شده ({count})',
  'مسیر دستی فایل اجرایی CLI': 'مسیر دستی فایل اجرایی CLI',
  'در حال ذخیره...': 'در حال ذخیره...',
  'ذخیره': 'ذخیره',
  'مسیر باید مطلق باشد و به یک فایل اجرایی موجود اشاره کند. پس از ذخیره، وضعیت دوباره بررسی می‌شود.':
    'مسیر باید مطلق باشد و به یک فایل اجرایی موجود اشاره کند. پس از ذخیره، وضعیت دوباره بررسی می‌شود.',
  'خواندن مدل‌ها ناموفق بود': 'خواندن مدل‌ها ناموفق بود',
  'خروج انجام شد': 'خروج انجام شد',
  'خطا در تغییر وضعیت': 'خطا در تغییر وضعیت',
  '✅ لینک ورود گوگل آماده شد. لطفاً روی دکمهٔ آبی زیر کلیک کنید یا لینک را کپی نمایید.':
    '✅ لینک ورود گوگل آماده شد. لطفاً روی دکمهٔ آبی زیر کلیک کنید یا لینک را کپی نمایید.',
  'خطا در دریافت آدرس ورود گوگل': 'خطا در دریافت آدرس ورود گوگل',
  '✅ ورود با موفقیت انجام شد! حساب Antigravity فعال است.':
    '✅ ورود با موفقیت انجام شد! حساب Antigravity فعال است.',
  'کد احراز هویت نامعتبر است یا منقضی شده.':
    'کد احراز هویت نامعتبر است یا منقضی شده.',
  'مدیریت اتصال Google Antigravity': 'مدیریت اتصال Google Antigravity',
  'تامین هوش، استدلال و مدل‌های ایجنت‌های DSH از طریق Antigravity CLI و تونل امن Xray.':
    'تامین هوش، استدلال و مدل‌های ایجنت‌های DSH از طریق Antigravity CLI و تونل امن Xray.',
  'بروزرسانی وضعیت': 'بروزرسانی وضعیت',
  'برای لغو کامل دسترسی این برنامه در گوگل: ':
    'برای لغو کامل دسترسی این برنامه در گوگل: ',
  'وضعیت اتصال به هوش Antigravity': 'وضعیت اتصال به هوش Antigravity',
  '✅ فعال در منوی مدل‌های چت (کلیک برای غیرفعال)':
    '✅ فعال در منوی مدل‌های چت (کلیک برای غیرفعال)',
  '⛔ غیرفعال در منوی مدل‌های چت (کلیک برای فعال)':
    '⛔ غیرفعال در منوی مدل‌های چت (کلیک برای فعال)',
  'فهرست مدل‌ها را از خود سرویس آنتیگرویتی می‌خواند':
    'فهرست مدل‌ها را از خود سرویس آنتیگرویتی می‌خواند',
  '🔄 به‌روزرسانی مدل‌ها از سرویس': '🔄 به‌روزرسانی مدل‌ها از سرویس',
  'خروج از حساب': 'خروج از حساب',
  'متصل و آماده استفاده': 'متصل و آماده استفاده',
  'نیاز به احراز هویت': 'نیاز به احراز هویت',
  'حساب متصل گوگل:': 'حساب متصل گوگل:',
  'مسیر تونل و پراکسی سرور:': 'مسیر تونل و پراکسی سرور:',
  'مدل‌های دردسترس:': 'مدل‌های دردسترس:',
  'نیاز به ورود برای نمایش': 'نیاز به ورود برای نمایش',
  'سرویس‌دهنده:': 'سرویس‌دهنده:',
  'از DSH خارج شدید و مدل‌ها از منوی چت برداشته شدند. اما توکن همچنان روی سرویس میزبان (پل) باقی است، چون آن سرویس اندپوینت خروج ندارد. برای لغو کامل، همین حالا ورود تازه بزنید (توکن قدیمی بازنویسی می‌شود) یا از ':
    'از DSH خارج شدید و مدل‌ها از منوی چت برداشته شدند. اما توکن همچنان روی سرویس میزبان (پل) باقی است، چون آن سرویس اندپوینت خروج ندارد. برای لغو کامل، همین حالا ورود تازه بزنید (توکن قدیمی بازنویسی می‌شود) یا از ',
  ' دسترسی برنامه را لغو کنید.': ' دسترسی برنامه را لغو کنید.',
  'ورود به حساب گوگل (OAuth Sign-In)': 'ورود به حساب گوگل (OAuth Sign-In)',
  'برای اتصال، روی دکمهٔ زیر کلیک کنید تا لینک ورود گوگل ساخته شود:':
    'برای اتصال، روی دکمهٔ زیر کلیک کنید تا لینک ورود گوگل ساخته شود:',
  'در حال ایجاد لینک ورود امن...': 'در حال ایجاد لینک ورود امن...',
  '🔑 ۱. دریافت لینک ورود به حساب Google': '🔑 ۱. دریافت لینک ورود به حساب Google',
  '🚀 کلیک کنید: باز کردن صفحه ورود گوگل در پنجره جدید':
    '🚀 کلیک کنید: باز کردن صفحه ورود گوگل در پنجره جدید',
  'اگر پاپ‌آپ مرورگر باز نشد، آدرس زیر را کپی کرده و در تب دیگری باز کنید:':
    'اگر پاپ‌آپ مرورگر باز نشد، آدرس زیر را کپی کرده و در تب دیگری باز کنید:',
  '✅ کپی شد!': '✅ کپی شد!',
  '📋 کپی لینک': '📋 کپی لینک',
  '۲. کد اعتبارسنجی (Authorization Code) دریافتی از گوگل را اینجا وارد کنید:':
    '۲. کد اعتبارسنجی (Authorization Code) دریافتی از گوگل را اینجا وارد کنید:',
  'کد تایید Google (مثلاً 4/0A...)': 'کد تایید Google (مثلاً 4/0A...)',
  'در حال ثبت...': 'در حال ثبت...',
  'تایید و اتصال به Antigravity': 'تایید و اتصال به Antigravity',
  '✅ سیستم کاملاً آماده است': '✅ سیستم کاملاً آماده است',
  'ایجنت‌های DSH اکنون بدون هزینه API و مستقیماً از طریق Antigravity و اینترنت آزاد سرور فعالیت می‌کنند.':
    'ایجنت‌های DSH اکنون بدون هزینه API و مستقیماً از طریق Antigravity و اینترنت آزاد سرور فعالیت می‌کنند.',
  'Antigravity: متصل': 'Antigravity: متصل',
  'Antigravity: نیاز به ورود (کلیک کنید)': 'Antigravity: نیاز به ورود (کلیک کنید)',
  'اتصال Antigravity': 'اتصال Antigravity',

  // ── پیام‌های نیمهٔ میزبان (src/host/index.js) — همانی ───────────────────
  'Antigravity (گوگل)': 'Antigravity (گوگل)',
  'سرویس مدل‌ها را نداد (HTTP {status})':
    'سرویس مدل‌ها را نداد (HTTP {status})',
  'configEditor در دسترس نیست': 'configEditor در دسترس نیست',
  'ردیف llm-pi-ai در این پروفایل نیست':
    'ردیف llm-pi-ai در این پروفایل نیست',
  'Google Antigravity را از https://antigravity.google/download/ نصب کن — agy.exe را در %LOCALAPPDATA%\\agy\\bin می‌گذارد. همان پوشه را به PATH اضافه کن یا AGY_HOME را روی ریشهٔ نصب بگذار.':
    'Google Antigravity را از https://antigravity.google/download/ نصب کن — agy.exe را در %LOCALAPPDATA%\\agy\\bin می‌گذارد. همان پوشه را به PATH اضافه کن یا AGY_HOME را روی ریشهٔ نصب بگذار.',
  'Google Antigravity را از https://antigravity.google/download/ برای سیستم‌عاملت نصب کن، سپس باینری agy را روی PATH بگذار (یا AGY_HOME را تنظیم کن) و اجراپذیرش کن: chmod +x agy':
    'Google Antigravity را از https://antigravity.google/download/ برای سیستم‌عاملت نصب کن، سپس باینری agy را روی PATH بگذار (یا AGY_HOME را تنظیم کن) و اجراپذیرش کن: chmod +x agy',
  'مسیر خالی است': 'مسیر خالی است',
  'مسیر شامل کاراکتر غیرمجاز است':
    'مسیر شامل کاراکتر غیرمجاز است',
  'مسیر باید مطلق باشد': 'مسیر باید مطلق باشد',
  'فایل اجراپذیر پیدا نشد: {path}': 'فایل اجراپذیر پیدا نشد: {path}',
  'ذخیرهٔ مسیر ممکن نشد': 'ذخیرهٔ مسیر ممکن نشد',
  'مدل‌های Antigravity فعال شدند (فهرست تازه از سرویس خوانده نشد؛ از دکمهٔ «به‌روزرسانی مدل‌ها» استفاده کنید).':
    'مدل‌های Antigravity فعال شدند (فهرست تازه از سرویس خوانده نشد؛ از دکمهٔ «به‌روزرسانی مدل‌ها» استفاده کنید).',
  '{count} مدل واقعی از سرویس آنتی‌گرویتی خوانده و فعال شد.':
    '{count} مدل واقعی از سرویس آنتی‌گرویتی خوانده و فعال شد.',
  'مدل‌های Antigravity غیرفعال شدند و از لیست انتخابگر چت حذف گردیدند.':
    'مدل‌های Antigravity غیرفعال شدند و از لیست انتخابگر چت حذف گردیدند.',
  '{count} مدل از سرویس خوانده و ثبت شد.':
    '{count} مدل از سرویس خوانده و ثبت شد.',
  'خواندن مدل‌ها ناموفق بود: {error}': 'خواندن مدل‌ها ناموفق بود: {error}',
  'از حساب خارج شدید و مدل‌ها از DSH برداشته شدند.':
    'از حساب خارج شدید و مدل‌ها از DSH برداشته شدند.',
  'حساب از DSH قطع شد و مدل‌ها از لیست برداشته شدند. توکن روی سرویس میزبان باقی می‌ماند؛ برای لغو کامل دسترسی، از myaccount.google.com/permissions استفاده کنید.':
    'حساب از DSH قطع شد و مدل‌ها از لیست برداشته شدند. توکن روی سرویس میزبان باقی می‌ماند؛ برای لغو کامل دسترسی، از myaccount.google.com/permissions استفاده کنید.',
  'عدم ارتباط با پل آنتی‌گرویتی ({url}): {message}':
    'عدم ارتباط با پل آنتی‌گرویتی ({url}): {message}',
  'dsh-antigravity: پلاگین فعال شد (پل اتصال: %s)':
    'dsh-antigravity: پلاگین فعال شد (پل اتصال: %s)'
}

const AR_DICT = {
  'مسیر دستی ذخیره‌شده': 'المسار اليدوي المحفوظ',
  'متغیر محیطی': 'متغيّر بيئي',
  'متغیر PATH': 'متغيّر PATH',
  'مسیرهای رایج نصب': 'مسارات التثبيت الشائعة',
  'پاسخ نامعتبر از سرور ({status})': 'استجابة غير صالحة من الخادم ({status})',
  'ارتباط با سرور برقرار نشد': 'تعذّر الاتصال بالخادم',
  'کپی خودکار ممکن نشد؛ متن را دستی انتخاب و کپی کنید.':
    'تعذّر النسخ التلقائي؛ حدّد النص وانسخه يدويًا.',
  'لطفاً مسیر فایل اجرایی را وارد کنید.': 'يُرجى إدخال مسار الملف التنفيذي.',
  'مسیر CLI ذخیره و تایید شد.': 'تم حفظ مسار CLI والتحقق منه.',
  'ذخیرهٔ مسیر ناموفق بود ({status})': 'فشل حفظ المسار ({status})',
  '🧩 تشخیص CLI (Antigravity / agy)': '🧩 اكتشاف CLI ‏(Antigravity / agy)',
  'نصب است ✓': 'مثبَّت ✓',
  'نصب نیست ✗': 'غير مثبَّت ✗',
  'در حال بررسی...': 'جارٍ التحقق...',
  '🔄 بررسی دوباره': '🔄 التحقق مرة أخرى',
  'بررسی CLI ممکن نشد: {error}': 'تعذّر التحقق من CLI: {error}',
  'در حال جست‌وجوی CLI روی این سیستم...': 'جارٍ البحث عن CLI على هذا النظام...',
  'مسیر فایل اجرایی:': 'مسار الملف التنفيذي:',
  'نسخه:': 'الإصدار:',
  'نامشخص': 'غير معروف',
  'منبع تشخیص:': 'مصدر الاكتشاف:',
  'CLI آنتی‌گرویتی (agy) روی این سیستم پیدا نشد. می‌توانید دستور نصب را کپی کنید و خودتان اجرا کنید، یا مسیر فایل اجرایی را پایین وارد کنید.':
    'لم يُعثر على CLI الخاص بـ Antigravity ‏(agy) على هذا النظام. يمكنك نسخ أمر التثبيت وتنفيذه بنفسك، أو إدخال مسار الملف التنفيذي أدناه.',
  'راهنمای نصب (فقط نمایش — این پنل هیچ دستوری اجرا نمی‌کند):':
    'إرشادات التثبيت (للعرض فقط — لا تُنفّذ هذه اللوحة أي أوامر):',
  '✅ کپی شد': '✅ تم النسخ',
  '📋 کپی دستور نصب': '📋 نسخ أمر التثبيت',
  '📖 مستندات نصب': '📖 وثائق التثبيت',
  '{count} مسیر بررسی شد': 'تم التحقق من {count} مسارًا',
  'مسیرهای بررسی‌شده ({count})': 'المسارات التي تم التحقق منها ({count})',
  'مسیر دستی فایل اجرایی CLI': 'مسار الملف التنفيذي لـ CLI يدويًا',
  'در حال ذخیره...': 'جارٍ الحفظ...',
  'ذخیره': 'حفظ',
  'مسیر باید مطلق باشد و به یک فایل اجرایی موجود اشاره کند. پس از ذخیره، وضعیت دوباره بررسی می‌شود.':
    'يجب أن يكون المسار مطلقًا وأن يشير إلى ملف تنفيذي موجود. بعد الحفظ، تُعاد مراجعة الحالة.',
  'خواندن مدل‌ها ناموفق بود': 'فشلت قراءة النماذج',
  'خروج انجام شد': 'تم تسجيل الخروج',
  'خطا در تغییر وضعیت': 'خطأ في تغيير الحالة',
  '✅ لینک ورود گوگل آماده شد. لطفاً روی دکمهٔ آبی زیر کلیک کنید یا لینک را کپی نمایید.':
    '✅ أصبح رابط تسجيل الدخول إلى Google جاهزًا. يُرجى النقر على الزر الأزرق أدناه أو نسخ الرابط.',
  'خطا در دریافت آدرس ورود گوگل': 'خطأ في الحصول على عنوان تسجيل الدخول إلى Google',
  '✅ ورود با موفقیت انجام شد! حساب Antigravity فعال است.':
    '✅ تم تسجيل الدخول بنجاح! حساب Antigravity نشط.',
  'کد احراز هویت نامعتبر است یا منقضی شده.':
    'رمز التفويض غير صالح أو منتهي الصلاحية.',
  'مدیریت اتصال Google Antigravity': 'إدارة اتصال Google Antigravity',
  'تامین هوش، استدلال و مدل‌های ایجنت‌های DSH از طریق Antigravity CLI و تونل امن Xray.':
    'تشغيل ذكاء وكلاء DSH واستدلالهم ونماذجهم عبر Antigravity CLI ونفق Xray الآمن.',
  'بروزرسانی وضعیت': 'تحديث الحالة',
  'برای لغو کامل دسترسی این برنامه در گوگل: ':
    'لإلغاء وصول هذا التطبيق في Google بالكامل: ',
  'وضعیت اتصال به هوش Antigravity': 'حالة الاتصال بذكاء Antigravity',
  '✅ فعال در منوی مدل‌های چت (کلیک برای غیرفعال)':
    '✅ مُفعّل في قائمة نماذج المحادثة (انقر للتعطيل)',
  '⛔ غیرفعال در منوی مدل‌های چت (کلیک برای فعال)':
    '⛔ مُعطّل في قائمة نماذج المحادثة (انقر للتفعيل)',
  'فهرست مدل‌ها را از خود سرویس آنتیگرویتی می‌خواند':
    'يقرأ قائمة النماذج من خدمة Antigravity نفسها',
  '🔄 به‌روزرسانی مدل‌ها از سرویس': '🔄 تحديث النماذج من الخدمة',
  'خروج از حساب': 'تسجيل الخروج من الحساب',
  'متصل و آماده استفاده': 'متصل وجاهز للاستخدام',
  'نیاز به احراز هویت': 'يلزم التحقق من الهوية',
  'حساب متصل گوگل:': 'حساب Google المتصل:',
  'مسیر تونل و پراکسی سرور:': 'نفق الخادم والوكيل:',
  'مدل‌های دردسترس:': 'النماذج المتاحة:',
  'نیاز به ورود برای نمایش': 'يلزم تسجيل الدخول للعرض',
  'سرویس‌دهنده:': 'المزوّد:',
  'از DSH خارج شدید و مدل‌ها از منوی چت برداشته شدند. اما توکن همچنان روی سرویس میزبان (پل) باقی است، چون آن سرویس اندپوینت خروج ندارد. برای لغو کامل، همین حالا ورود تازه بزنید (توکن قدیمی بازنویسی می‌شود) یا از ':
    'لقد سجّلت الخروج من DSH وأُزيلت النماذج من قائمة المحادثة. لكن الرمز لا يزال باقيًا على خدمة المضيف (الجسر)، لأن تلك الخدمة لا تملك نقطة نهاية لتسجيل الخروج. للإلغاء الكامل، سجّل الدخول من جديد الآن (يُستبدل الرمز القديم) أو استخدم ',
  ' دسترسی برنامه را لغو کنید.': ' لإلغاء وصول التطبيق.',
  'ورود به حساب گوگل (OAuth Sign-In)': 'تسجيل الدخول إلى حساب Google ‏(OAuth Sign-In)',
  'برای اتصال، روی دکمهٔ زیر کلیک کنید تا لینک ورود گوگل ساخته شود:':
    'للاتصال، انقر على الزر أدناه لإنشاء رابط تسجيل الدخول إلى Google:',
  'در حال ایجاد لینک ورود امن...': 'جارٍ إنشاء رابط تسجيل دخول آمن...',
  '🔑 ۱. دریافت لینک ورود به حساب Google': '🔑 ١. الحصول على رابط تسجيل الدخول إلى حساب Google',
  '🚀 کلیک کنید: باز کردن صفحه ورود گوگل در پنجره جدید':
    '🚀 انقر هنا: فتح صفحة تسجيل الدخول إلى Google في نافذة جديدة',
  'اگر پاپ‌آپ مرورگر باز نشد، آدرس زیر را کپی کرده و در تب دیگری باز کنید:':
    'إذا لم تُفتح النافذة المنبثقة في المتصفح، فانسخ العنوان أدناه وافتحه في علامة تبويب أخرى:',
  '✅ کپی شد!': '✅ تم النسخ!',
  '📋 کپی لینک': '📋 نسخ الرابط',
  '۲. کد اعتبارسنجی (Authorization Code) دریافتی از گوگل را اینجا وارد کنید:':
    '٢. أدخل رمز التفويض (Authorization Code) الذي تلقيته من Google هنا:',
  'کد تایید Google (مثلاً 4/0A...)': 'رمز تفويض Google ‏(مثل 4/0A...)',
  'در حال ثبت...': 'جارٍ الإرسال...',
  'تایید و اتصال به Antigravity': 'التأكيد والاتصال بـ Antigravity',
  '✅ سیستم کاملاً آماده است': '✅ النظام جاهز تمامًا',
  'ایجنت‌های DSH اکنون بدون هزینه API و مستقیماً از طریق Antigravity و اینترنت آزاد سرور فعالیت می‌کنند.':
    'يعمل وكلاء DSH الآن دون تكلفة API، مباشرةً عبر Antigravity والإنترنت الحرّ للخادم.',
  'Antigravity: متصل': 'Antigravity: متصل',
  'Antigravity: نیاز به ورود (کلیک کنید)': 'Antigravity: يلزم تسجيل الدخول (انقر)',
  'اتصال Antigravity': 'اتصال Antigravity',

  // ── پیام‌های نیمهٔ میزبان (src/host/index.js) ──────────────────────────
  'Antigravity (گوگل)': 'Antigravity (Google)',
  'سرویس مدل‌ها را نداد (HTTP {status})':
    'لم تُرجع الخدمة النماذج (HTTP {status})',
  'configEditor در دسترس نیست': 'configEditor غير متاح',
  'ردیف llm-pi-ai در این پروفایل نیست':
    'صف llm-pi-ai غير موجود في هذا الملف الشخصي',
  'Google Antigravity را از https://antigravity.google/download/ نصب کن — agy.exe را در %LOCALAPPDATA%\\agy\\bin می‌گذارد. همان پوشه را به PATH اضافه کن یا AGY_HOME را روی ریشهٔ نصب بگذار.':
    'ثبّت Google Antigravity من https://antigravity.google/download/ — فهو يضع agy.exe داخل %LOCALAPPDATA%\\agy\\bin. أضف هذا المجلد إلى PATH، أو اضبط AGY_HOME على جذر التثبيت.',
  'Google Antigravity را از https://antigravity.google/download/ برای سیستم‌عاملت نصب کن، سپس باینری agy را روی PATH بگذار (یا AGY_HOME را تنظیم کن) و اجراپذیرش کن: chmod +x agy':
    'ثبّت Google Antigravity من https://antigravity.google/download/ لنظامك، ثم ضع الملف التنفيذي agy في PATH (أو اضبط AGY_HOME) واجعله قابلًا للتنفيذ: chmod +x agy',
  'مسیر خالی است': 'المسار فارغ',
  'مسیر شامل کاراکتر غیرمجاز است':
    'المسار يحتوي على حرف غير مسموح',
  'مسیر باید مطلق باشد': 'يجب أن يكون المسار مطلقًا',
  'فایل اجراپذیر پیدا نشد: {path}': 'لم يُعثر على الملف التنفيذي: {path}',
  'ذخیرهٔ مسیر ممکن نشد': 'تعذّر حفظ المسار',
  'مدل‌های Antigravity فعال شدند (فهرست تازه از سرویس خوانده نشد؛ از دکمهٔ «به‌روزرسانی مدل‌ها» استفاده کنید).':
    'تم تفعيل نماذج Antigravity (تعذّرت قراءة قائمة حديثة من الخدمة؛ استخدم زر «تحديث النماذج»).',
  '{count} مدل واقعی از سرویس آنتی‌گرویتی خوانده و فعال شد.':
    'تمت قراءة {count} نموذجًا فعليًا من خدمة Antigravity وتفعيلها.',
  'مدل‌های Antigravity غیرفعال شدند و از لیست انتخابگر چت حذف گردیدند.':
    'تم تعطيل نماذج Antigravity وإزالتها من قائمة اختيار نماذج المحادثة.',
  '{count} مدل از سرویس خوانده و ثبت شد.':
    'تمت قراءة {count} نموذجًا من الخدمة وتسجيلها.',
  'خواندن مدل‌ها ناموفق بود: {error}': 'فشلت قراءة النماذج: {error}',
  'از حساب خارج شدید و مدل‌ها از DSH برداشته شدند.':
    'لقد سجّلت الخروج وأُزيلت النماذج من DSH.',
  'حساب از DSH قطع شد و مدل‌ها از لیست برداشته شدند. توکن روی سرویس میزبان باقی می‌ماند؛ برای لغو کامل دسترسی، از myaccount.google.com/permissions استفاده کنید.':
    'تم فصل الحساب عن DSH وإزالة النماذج من القائمة. يبقى الرمز على خدمة المضيف؛ لإلغاء الوصول بالكامل، استخدم myaccount.google.com/permissions.',
  'عدم ارتباط با پل آنتی‌گرویتی ({url}): {message}':
    'تعذّر الاتصال بجسر Antigravity ({url}): {message}',
  'dsh-antigravity: پلاگین فعال شد (پل اتصال: %s)':
    'dsh-antigravity: تم تفعيل الإضافة (الجسر: %s)'
}

const h = React.createElement
const PANEL_ID = 'antigravity'
const STYLE_ID = 'dsh-antigravity-style'

// ── locale ────────────────────────────────────────────────────────────────
// کلید هر رشته در دیکشنری، خودِ متن فارسی است؛ تا وقتی apply اجرا نشده،
// t همان کلید را برمی‌گرداند و رابط کاربری به فارسی سالم می‌ماند.
const NS = 'antigravity'
let t = (key) => key

// ── ترجمهٔ پیام‌های میزبان ────────────────────────────────────────────────
// نیمهٔ میزبان سرویس زبان ندارد و همیشه فارسی برمی‌گرداند؛ پس هر پیامی که از
// آن می‌رسد پیش از نمایش از این‌جا می‌گذرد. پیام‌هایی که میزبان با جای‌نگهدار
// می‌سازد (مثل «... (HTTP 500)») کلید دقیقی ندارند، بنابراین کلیدهای
// جای‌نگهداردار را با مقدار واقعی تطبیق می‌دهیم و پارامترها را به t می‌دهیم.
const PLACEHOLDER_KEYS = Object.keys(EN_DICT)
  .filter(key => key.includes('{'))
  .map(key => {
    const names = []
    let pattern = ''
    for (const part of key.split(/(\{\w+\})/)) {
      const placeholder = /^\{(\w+)\}$/.exec(part)
      if (placeholder) {
        names.push(placeholder[1])
        pattern += '([\\s\\S]+?)'
      } else {
        pattern += part.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
      }
    }
    return { key, names, re: new RegExp(`^${pattern}$`) }
  })

function tMsg(message) {
  if (typeof message !== 'string' || message === '') return message
  const exact = t(message)
  if (exact !== message) return exact
  for (const entry of PLACEHOLDER_KEYS) {
    const match = entry.re.exec(message)
    if (!match) continue
    const params = {}
    entry.names.forEach((name, i) => { params[name] = match[i + 1] })
    const translated = t(entry.key, params)
    // اگر t هنوز به زبان فعال وصل نشده، پیام اصلی را دست‌نخورده برگردان.
    return translated === entry.key ? message : translated
  }
  return message
}

const CSS = `
.atg-root {
  --atg-bg: #fafafa; --atg-card: #ffffff; --atg-border: rgba(15,17,21,.12);
  --atg-text: #15171c; --atg-muted: #5d6272; --atg-accent: #1a73e8;
  --atg-success: #0d8a4e; --atg-danger: #d93025; --atg-code: #f1f3f4;
  direction: rtl; font-family: "Vazirmatn", system-ui, sans-serif;
  height: 100%; overflow: auto; padding: 24px 28px 60px; color: var(--atg-text);
}
body[data-ds-dark-theme] .atg-root, html[data-theme="dark"] .atg-root {
  --atg-bg: #151517; --atg-card: #1e1e22; --atg-border: rgba(255,255,255,.12);
  --atg-text: #e9e9ec; --atg-muted: #9aa0a6; --atg-accent: #8ab4f8;
  --atg-success: #34a853; --atg-danger: #ea4335; --atg-code: #202124;
}
.atg-wrap { max-width: 820px; margin: 0 auto; display: flex; flex-direction: column; gap: 20px; }
.atg-head { display: flex; align-items: center; justify-content: space-between; border-bottom: 1px solid var(--atg-border); padding-bottom: 16px; }
.atg-title { font-size: 20px; font-weight: 700; margin: 0; display: flex; align-items: center; gap: 10px; }
.atg-desc { font-size: 13px; color: var(--atg-muted); margin: 6px 0 0; line-height: 1.8; }
.atg-card { background: var(--atg-card); border: 1px solid var(--atg-border); border-radius: 14px; padding: 20px; display: flex; flex-direction: column; gap: 14px; box-shadow: 0 1px 3px rgba(0,0,0,.05); }
.atg-card-title { font-size: 15px; font-weight: 600; margin: 0; display: flex; align-items: center; gap: 8px; }
.atg-status-badge { display: inline-flex; align-items: center; gap: 6px; padding: 4px 10px; border-radius: 99px; font-size: 12px; font-weight: 500; }
.atg-status-badge--ok { background: color-mix(in srgb, var(--atg-success) 15%, transparent); color: var(--atg-success); border: 1px solid color-mix(in srgb, var(--atg-success) 30%, transparent); }
.atg-status-badge--err { background: color-mix(in srgb, var(--atg-danger) 15%, transparent); color: var(--atg-danger); border: 1px solid color-mix(in srgb, var(--atg-danger) 30%, transparent); }
.atg-dot { width: 8px; height: 8px; border-radius: 50%; background: currentColor; }
.atg-btn { display: inline-flex; align-items: center; justify-content: center; gap: 8px; border: 1px solid var(--atg-border); background: var(--atg-card); color: var(--atg-text); padding: 9px 16px; border-radius: 10px; font-size: 13px; font-family: inherit; cursor: pointer; transition: all .15s; text-decoration: none; font-weight: 500; }
.atg-btn:hover { border-color: var(--atg-accent); filter: brightness(1.05); }
.atg-btn--primary { background: var(--atg-accent); color: #ffffff !important; border-color: transparent; }
.atg-btn--primary:hover { background: color-mix(in srgb, var(--atg-accent) 85%, black); }
.atg-btn:disabled { opacity: .6; cursor: not-allowed; }
.atg-input { width: 100%; border: 1px solid var(--atg-border); background: var(--atg-code); color: var(--atg-text); padding: 10px 14px; border-radius: 10px; font-family: ui-monospace, monospace; font-size: 13px; outline: none; box-sizing: border-box; }
.atg-input:focus { border-color: var(--atg-accent); }
.atg-alert { padding: 12px 14px; border-radius: 10px; font-size: 12.5px; line-height: 1.8; }
.atg-alert--ok { background: color-mix(in srgb, var(--atg-success) 12%, transparent); color: var(--atg-success); border: 1px solid color-mix(in srgb, var(--atg-success) 30%, transparent); }
.atg-alert--err { background: color-mix(in srgb, var(--atg-danger) 12%, transparent); color: var(--atg-danger); border: 1px solid color-mix(in srgb, var(--atg-danger) 30%, transparent); }
.atg-list { list-style: none; padding: 0; margin: 0; display: flex; flex-direction: column; gap: 8px; font-size: 13px; }
.atg-item { display: flex; align-items: center; justify-content: space-between; border-bottom: 1px solid var(--atg-border); padding-bottom: 8px; }
.atg-label { color: var(--atg-muted); }
.atg-val { font-weight: 500; direction: ltr; }
.atg-pill-btn { display: inline-flex; align-items: center; gap: 6px; padding: 3px 9px; border-radius: 99px; font-size: 11.5px; border: 1px solid var(--atg-border); background: transparent; color: var(--atg-text); cursor: pointer; font-family: inherit; }
.atg-pill-btn:hover { border-color: var(--atg-accent); }
.atg-link-box { display: flex; flex-direction: column; gap: 10px; background: color-mix(in srgb, var(--atg-accent) 8%, var(--atg-card)); border: 1px solid color-mix(in srgb, var(--atg-accent) 25%, transparent); border-radius: 12px; padding: 14px; margin-top: 4px; }
.atg-copy-row { display: flex; gap: 8px; align-items: center; }
.atg-mono { font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; font-size: 12.5px; background: var(--atg-code); border: 1px solid var(--atg-border); border-radius: 8px; padding: 3px 8px; direction: ltr; text-align: left; word-break: break-all; user-select: text; -webkit-user-select: text; }
.atg-hint { background: var(--atg-code); border: 1px solid var(--atg-border); border-radius: 10px; padding: 12px 14px; display: flex; flex-direction: column; gap: 6px; }
.atg-details { border: 1px solid var(--atg-border); border-radius: 10px; padding: 10px 14px; font-size: 12.5px; }
.atg-details summary { cursor: pointer; color: var(--atg-muted); font-weight: 500; }
@media (max-width: 640px) {
  .atg-root { padding: 14px 12px 48px; }
  .atg-head { flex-direction: column; align-items: flex-start; gap: 10px; }
  .atg-card { padding: 14px; border-radius: 12px; }
  .atg-item { flex-direction: column; align-items: flex-start; gap: 4px; }
  .atg-pill-label { display: none; }
  .atg-pill-btn { padding: 4px 7px !important; margin: 0 2px !important; }
}
`

function ensureStyle() {
  if (typeof document === 'undefined') return
  if (document.getElementById(STYLE_ID)) return
  const style = document.createElement('style')
  style.id = STYLE_ID
  style.textContent = CSS
  document.head.appendChild(style)
}

function PlanetIcon({ size = 18 }) {
  return h('svg', {
    width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor',
    strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round'
  },
    h('circle', { cx: '12', cy: '12', r: '6' }),
    h('path', { d: 'M4 14C4 14 6 8 12 8C18 8 20 14 20 14' }),
    h('path', { d: 'M2 12C2 12 5.5 17 12 17C18.5 17 22 12 22 12' })
  )
}

// ══════════════════════════════════════════════════════════════════════════
// بخش «تشخیص CLI» — فقط نمایش و کپی؛ هیچ دستوری اینجا اجرا نمی‌شود.
// کلاینت تنها با GET/POST روی /antigravity/api/cli حرف می‌زند.
// ══════════════════════════════════════════════════════════════════════════
// برچسب منبع تشخیص باید هنگام رندر خوانده شود، نه هنگام import؛ وگرنه t
// هنوز به زبان فعال DSH وصل نشده و برچسب‌ها روی فارسی قفل می‌مانند.
function cliSourceLabel(source) {
  const labels = {
    user: t('مسیر دستی ذخیره‌شده'),
    env: t('متغیر محیطی'),
    path: t('متغیر PATH'),
    common: t('مسیرهای رایج نصب')
  }
  return labels[source]
}

/** آدرس اندپوینت تشخیص CLI؛ هرگز خطا پرت نمی‌کند. */
function cliEndpoint() {
  try {
    if (typeof document !== 'undefined' && document.baseURI) {
      return new URL('antigravity/api/cli', document.baseURI).href
    }
  } catch { /* آدرس نسبی جایگزین می‌شود */ }
  return '/antigravity/api/cli'
}

function CliSection() {
  const [cli, setCli] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState(null)
  const [pathInput, setPathInput] = useState('')
  const [saving, setSaving] = useState(false)
  const [copiedHint, setCopiedHint] = useState(false)

  const loadCli = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const res = await fetch(cliEndpoint(), { cache: 'no-store' })
      let data = null
      try { data = await res.json() } catch { data = null }
      if (!res.ok || !data) {
        throw new Error(tMsg(data?.error) || t('پاسخ نامعتبر از سرور ({status})', { status: res.status }))
      }
      setCli(data)
      if (typeof data.path === 'string' && data.path) setPathInput(data.path)
    } catch (err) {
      setCli(null)
      setError(tMsg(err?.message) || t('ارتباط با سرور برقرار نشد'))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadCli()
  }, [loadCli])

  const handleCopyHint = async () => {
    const text = tMsg(cli?.installHintFa || '')
    if (!text) return
    try {
      await navigator.clipboard.writeText(text)
      setCopiedHint(true)
      setTimeout(() => setCopiedHint(false), 2000)
    } catch {
      setNotice({ type: 'err', text: t('کپی خودکار ممکن نشد؛ متن را دستی انتخاب و کپی کنید.') })
    }
  }

  const handleSavePath = async (e) => {
    e?.preventDefault()
    const value = pathInput.trim()
    if (!value) {
      setNotice({ type: 'err', text: t('لطفاً مسیر فایل اجرایی را وارد کنید.') })
      return
    }
    setSaving(true)
    setNotice(null)
    try {
      const res = await fetch(cliEndpoint(), {
        method: 'POST',
        cache: 'no-store',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ path: value })
      })
      let data = null
      try { data = await res.json() } catch { data = null }
      if (res.ok && data?.ok) {
        setCli(data)
        setNotice({ type: 'ok', text: t('مسیر CLI ذخیره و تایید شد.') })
      } else {
        setNotice({ type: 'err', text: tMsg(data?.error) || t('ذخیرهٔ مسیر ناموفق بود ({status})', { status: res.status }) })
      }
    } catch (err) {
      setNotice({ type: 'err', text: tMsg(err?.message) || t('ارتباط با سرور برقرار نشد') })
    } finally {
      setSaving(false)
    }
  }

  const found = cli?.found === true
  const searched = Array.isArray(cli?.searched) ? cli.searched : []

  return h('div', { className: 'atg-card' },
    h('div', { style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 } },
      h('h3', { className: 'atg-card-title' }, t('🧩 تشخیص CLI (Antigravity / agy)')),
      h('div', { style: { display: 'flex', alignItems: 'center', gap: 8 } },
        cli ? h('span', { className: `atg-status-badge atg-status-badge--${found ? 'ok' : 'err'}` },
          h('span', { className: 'atg-dot' }),
          found ? t('نصب است ✓') : t('نصب نیست ✗')
        ) : null,
        h('button', {
          type: 'button',
          className: 'atg-btn',
          style: { padding: '5px 12px', fontSize: 12 },
          disabled: loading,
          onClick: loadCli
        }, loading ? t('در حال بررسی...') : t('🔄 بررسی دوباره'))
      )
    ),

    error ? h('div', { className: 'atg-alert atg-alert--err' }, t('بررسی CLI ممکن نشد: {error}', { error })) : null,
    notice ? h('div', { className: `atg-alert atg-alert--${notice.type}` }, notice.text) : null,
    !cli && loading && !error ? h('p', { className: 'atg-desc', style: { margin: 0 } }, t('در حال جست‌وجوی CLI روی این سیستم...')) : null,

    cli && found ? h('ul', { className: 'atg-list' },
      h('li', { className: 'atg-item' },
        h('span', { className: 'atg-label' }, t('مسیر فایل اجرایی:')),
        h('code', { className: 'atg-mono' }, cli.path || '—')
      ),
      h('li', { className: 'atg-item' },
        h('span', { className: 'atg-label' }, t('نسخه:')),
        h('code', { className: 'atg-mono' }, cli.version || t('نامشخص'))
      ),
      h('li', { className: 'atg-item' },
        h('span', { className: 'atg-label' }, t('منبع تشخیص:')),
        h('span', { className: 'atg-val' }, cliSourceLabel(cli.source) || cli.source || '—')
      )
    ) : null,

    cli && !found ? h('div', { style: { display: 'flex', flexDirection: 'column', gap: 12 } },
      h('div', { className: 'atg-alert atg-alert--err' },
        t('CLI آنتی‌گرویتی (agy) روی این سیستم پیدا نشد. می‌توانید دستور نصب را کپی کنید و خودتان اجرا کنید، یا مسیر فایل اجرایی را پایین وارد کنید.')
      ),
      cli.installHintFa ? h('div', { className: 'atg-hint' },
        h('span', { style: { fontSize: 12, color: 'var(--atg-muted)' } }, t('راهنمای نصب (فقط نمایش — این پنل هیچ دستوری اجرا نمی‌کند):')),
        h('code', { className: 'atg-mono', style: { whiteSpace: 'pre-wrap', display: 'block' } }, tMsg(cli.installHintFa))
      ) : null,
      h('div', { style: { display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' } },
        h('button', {
          type: 'button',
          className: 'atg-btn',
          disabled: !cli.installHintFa,
          onClick: handleCopyHint
        }, copiedHint ? t('✅ کپی شد') : t('📋 کپی دستور نصب')),
        cli.docs ? h('a', {
          href: cli.docs,
          target: '_blank',
          rel: 'noopener noreferrer',
          className: 'atg-btn',
          style: { textDecoration: 'none' }
        }, t('📖 مستندات نصب')) : null,
        typeof cli.checked === 'number'
          ? h('span', { style: { fontSize: 12, color: 'var(--atg-muted)' } }, t('{count} مسیر بررسی شد', { count: cli.checked }))
          : null
      ),
      searched.length ? h('details', { className: 'atg-details' },
        h('summary', null, t('مسیرهای بررسی‌شده ({count})', { count: searched.length })),
        h('ul', { className: 'atg-list', style: { marginTop: 10 } },
          searched.map((p, i) => h('li', { key: `${i}-${p}` },
            h('code', { className: 'atg-mono' }, String(p))
          ))
        )
      ) : null
    ) : null,

    h('form', {
      onSubmit: handleSavePath,
      style: { display: 'flex', flexDirection: 'column', gap: 10, borderTop: '1px solid var(--atg-border)', paddingTop: 14 }
    },
      h('label', { style: { fontSize: 13, fontWeight: 600 } }, t('مسیر دستی فایل اجرایی CLI')),
      h('div', { style: { display: 'flex', gap: 10, flexWrap: 'wrap' } },
        h('input', {
          type: 'text',
          className: 'atg-input',
          dir: 'ltr',
          placeholder: cli?.platform === 'win32' ? 'C:\\Users\\me\\AppData\\Local\\agy\\bin\\agy.exe' : '/usr/local/bin/agy',
          value: pathInput,
          onChange: (e) => setPathInput(e.target.value)
        }),
        h('button', {
          type: 'submit',
          className: 'atg-btn atg-btn--primary',
          disabled: saving || !pathInput.trim()
        }, saving ? t('در حال ذخیره...') : t('ذخیره'))
      ),
      h('p', { className: 'atg-desc', style: { margin: 0 } },
        t('مسیر باید مطلق باشد و به یک فایل اجرایی موجود اشاره کند. پس از ذخیره، وضعیت دوباره بررسی می‌شود.')
      )
    )
  )
}

function AntigravityStudio() {
  const [status, setStatus] = useState(null)
  const [loading, setLoading] = useState(true)
  const [loginStarting, setLoginStarting] = useState(false)
  const [authUrl, setAuthUrl] = useState('')
  const [copied, setCopied] = useState(false)
  const [code, setCode] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [notice, setNotice] = useState(null)
  const [toggling, setToggling] = useState(false)
  const [revokeUrl, setRevokeUrl] = useState('')

  const fetchStatus = useCallback(async () => {
    try {
      setLoading(true)
      const res = await fetch('/antigravity/api/status')
      const data = await res.json()
      setStatus(data)
    } catch (e) {
      setStatus({ authenticated: false, error: e.message })
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchStatus()
  }, [fetchStatus])

  /** خواندن فهرست واقعی مدل‌ها از سرویس و ثبت آن در DSH. */
  const handleSyncModels = async () => {
    setToggling(true)
    setNotice(null)
    try {
      const res = await fetch(new URL('antigravity/api/models/sync', document.baseURI).href, { method: 'POST' })
      const data = await res.json()
      if (data.ok) {
        setStatus(prev => ({ ...(prev || {}), enabled: true, models: (data.models || []).map(model => model.id) }))
        setNotice({ type: 'ok', text: tMsg(data.message) })
        await fetchStatus()
      } else {
        setNotice({ type: 'err', text: tMsg(data.error) || t('خواندن مدل‌ها ناموفق بود') })
      }
    } catch (err) {
      setNotice({ type: 'err', text: tMsg(err.message) })
    } finally {
      setToggling(false)
    }
  }

  /** خروج از حساب: قطع از DSH + راهنمای لغو کامل در گوگل. */
  const handleLogout = async () => {
    setToggling(true)
    setNotice(null)
    try {
      const res = await fetch(new URL('antigravity/api/logout', document.baseURI).href, { method: 'POST' })
      const data = await res.json()
      // وضعیت را از نو می‌خوانیم تا رابط کاربری فوراً خروج را نشان دهد.
      setStatus({ authenticated: false, email: '', models: [], enabled: false, signedOut: true })
      setAuthUrl('')
      setNotice({ type: data.ok ? 'ok' : 'err', text: tMsg(data.message) || t('خروج انجام شد') })
      if (data.revokeUrl) setRevokeUrl(data.revokeUrl)
      await fetchStatus()
    } catch (err) {
      setNotice({ type: 'err', text: tMsg(err.message) })
    } finally {
      setToggling(false)
    }
  }

  const handleToggleEnabled = async () => {
    const nextVal = !(status?.enabled !== false)
    setToggling(true)
    setNotice(null)
    try {
      const res = await fetch(new URL('antigravity/api/toggle', document.baseURI).href, {
        method: 'POST',
        cache: 'no-store',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ enabled: nextVal })
      })
      const data = await res.json()
      if (data.ok) {
        setStatus(prev => ({ ...(prev || {}), enabled: data.enabled }))
        setNotice({ type: 'ok', text: tMsg(data.message) })
      } else {
        setNotice({ type: 'err', text: tMsg(data.error) || t('خطا در تغییر وضعیت') })
      }
    } catch (err) {
      setNotice({ type: 'err', text: tMsg(err.message) })
    } finally {
      setToggling(false)
    }
  }

  const handleStartLogin = async () => {
    setLoginStarting(true)
    setNotice(null)
    try {
      const res = await fetch('/antigravity/api/login/start', { method: 'POST' })
      const data = await res.json()
      if (data.ok && data.authUrl) {
        setAuthUrl(data.authUrl)
        setNotice({ type: 'ok', text: t('✅ لینک ورود گوگل آماده شد. لطفاً روی دکمهٔ آبی زیر کلیک کنید یا لینک را کپی نمایید.') })
      } else {
        setNotice({ type: 'err', text: tMsg(data.error) || t('خطا در دریافت آدرس ورود گوگل') })
      }
    } catch (e) {
      setNotice({ type: 'err', text: tMsg(e.message) })
    } finally {
      setLoginStarting(false)
    }
  }

  const handleCopy = () => {
    if (!authUrl) return
    navigator.clipboard.writeText(authUrl)
    setCopied(true)
    setTimeout(() => setCopied(false), 3000)
  }

  const handleSubmitCode = async () => {
    if (!code.trim()) return
    setSubmitting(true)
    setNotice(null)
    try {
      const res = await fetch('/antigravity/api/login/submit', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ code: code.trim() })
      })
      const data = await res.json()
      if (data.ok) {
        setNotice({ type: 'ok', text: t('✅ ورود با موفقیت انجام شد! حساب Antigravity فعال است.') })
        setCode('')
        setAuthUrl('')
        fetchStatus()
      } else {
        setNotice({ type: 'err', text: tMsg(data.message) || t('کد احراز هویت نامعتبر است یا منقضی شده.') })
      }
    } catch (e) {
      setNotice({ type: 'err', text: tMsg(e.message) })
    } finally {
      setSubmitting(false)
    }
  }

  const isAuthed = status?.authenticated === true

  return h('div', { className: 'atg-root' },
    h('div', { className: 'atg-wrap' },
      h('div', { className: 'atg-head' },
        h('div', null,
          h('h1', { className: 'atg-title' },
            h(PlanetIcon, { size: 24 }),
            t('مدیریت اتصال Google Antigravity')
          ),
          h('p', { className: 'atg-desc' },
            t('تامین هوش، استدلال و مدل‌های ایجنت‌های DSH از طریق Antigravity CLI و تونل امن Xray.')
          )
        ),
        h('div', null,
          h('button', { className: 'atg-btn', onClick: fetchStatus, disabled: loading }, t('بروزرسانی وضعیت'))
        )
      ),

      notice ? h('div', { className: `atg-alert atg-alert--${notice.type}` }, notice.text) : null,
      revokeUrl ? h('p', { className: 'atg-desc' },
        t('برای لغو کامل دسترسی این برنامه در گوگل: '),
        h('a', { href: revokeUrl, target: '_blank', rel: 'noreferrer' }, revokeUrl)) : null,

      h('div', { className: 'atg-card' },
        h('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 } },
          h('h3', { className: 'atg-card-title' }, t('وضعیت اتصال به هوش Antigravity')),
          h('div', { style: { display: 'flex', alignItems: 'center', gap: 8 } },
            h('button', {
              type: 'button',
              className: 'atg-btn',
              style: { padding: '5px 12px', fontSize: 12, background: status?.enabled !== false ? 'color-mix(in srgb, var(--atg-success) 15%, transparent)' : '', color: status?.enabled !== false ? 'var(--atg-success)' : '' },
              disabled: toggling,
              onClick: handleToggleEnabled
            }, status?.enabled !== false ? t('✅ فعال در منوی مدل‌های چت (کلیک برای غیرفعال)') : t('⛔ غیرفعال در منوی مدل‌های چت (کلیک برای فعال)')),
            h('button', {
              type: 'button', className: 'atg-btn', disabled: toggling, style: { padding: '5px 12px', fontSize: 12 },
              title: t('فهرست مدل‌ها را از خود سرویس آنتیگرویتی می‌خواند'),
              onClick: handleSyncModels,
            }, t('🔄 به‌روزرسانی مدل‌ها از سرویس')),
            h('button', {
              type: 'button', className: 'atg-btn', disabled: toggling,
              style: { padding: '5px 12px', fontSize: 12, color: 'var(--atg-danger, #d92d20)' },
              onClick: handleLogout,
            }, t('خروج از حساب')),
            h('span', { className: `atg-status-badge atg-status-badge--${isAuthed ? 'ok' : 'err'}` },
              h('span', { className: 'atg-dot' }),
              isAuthed ? t('متصل و آماده استفاده') : t('نیاز به احراز هویت')
            )
          )
        ),
        h('ul', { className: 'atg-list' },
          status?.email ? h('li', { className: 'atg-item' },
            h('span', { className: 'atg-label' }, t('حساب متصل گوگل:')),
            h('span', { className: 'atg-val', style: { color: 'var(--atg-primary)', fontWeight: 'bold' } }, status.email)
          ) : null,
          h('li', { className: 'atg-item' },
            h('span', { className: 'atg-label' }, t('مسیر تونل و پراکسی سرور:')),
            h('span', { className: 'atg-val' }, 'Xray SOCKS5 (127.0.0.1:10808) / HTTP (10809)')
          ),
          h('li', { className: 'atg-item' },
            h('span', { className: 'atg-label' }, t('مدل‌های دردسترس:')),
            h('span', { className: 'atg-val' }, isAuthed ? (status?.models || []).join(' · ') : t('نیاز به ورود برای نمایش'))
          ),
          h('li', { className: 'atg-item' },
            h('span', { className: 'atg-label' }, t('سرویس‌دهنده:')),
            h('span', { className: 'atg-val' }, 'Google Antigravity CLI (agy v1.5.3)')
          )
        )
      ),

      // کارت تشخیص CLI — نصب بودن، مسیر، نسخه و راهنمای نصب
      h(CliSection),

      status?.signedOut === true && status?.bridgeAuthenticated === true ? h('div', { className: 'atg-alert atg-alert--err', style: { lineHeight: 2 } },
        t('از DSH خارج شدید و مدل‌ها از منوی چت برداشته شدند. اما توکن همچنان روی سرویس میزبان (پل) باقی است، چون آن سرویس اندپوینت خروج ندارد. برای لغو کامل، همین حالا ورود تازه بزنید (توکن قدیمی بازنویسی می‌شود) یا از '),
        h('a', { href: 'https://myaccount.google.com/permissions', target: '_blank', rel: 'noreferrer' }, 'صفحهٔ دسترسی‌های گوگل'),
        t(' دسترسی برنامه را لغو کنید.')) : null,

      !isAuthed ? h('div', { className: 'atg-card' },
        h('h3', { className: 'atg-card-title' }, t('ورود به حساب گوگل (OAuth Sign-In)')),
        h('p', { className: 'atg-desc' },
          t('برای اتصال، روی دکمهٔ زیر کلیک کنید تا لینک ورود گوگل ساخته شود:')
        ),
        h('div', { style: { display: 'flex', flexDirection: 'column', gap: 14 } },
          !authUrl ? h('div', null,
            h('button', {
              className: 'atg-btn atg-btn--primary',
              onClick: handleStartLogin,
              disabled: loginStarting
            }, loginStarting ? t('در حال ایجاد لینک ورود امن...') : t('🔑 ۱. دریافت لینک ورود به حساب Google'))
          ) : h('div', { style: { display: 'flex', flexDirection: 'column', gap: 12 } },
            // دکمه باز کردن مستقیم لینک
            h('a', {
              href: authUrl,
              target: '_blank',
              rel: 'noopener noreferrer',
              className: 'atg-btn atg-btn--primary',
              style: { padding: '13px 20px', fontSize: '14px', fontWeight: 'bold' }
            }, t('🚀 کلیک کنید: باز کردن صفحه ورود گوگل در پنجره جدید')),

            // باکس کپی دستی لینک
            h('div', { className: 'atg-link-box' },
              h('span', { style: { fontSize: 12, color: 'var(--atg-muted)' } },
                t('اگر پاپ‌آپ مرورگر باز نشد، آدرس زیر را کپی کرده و در تب دیگری باز کنید:')
              ),
              h('div', { className: 'atg-copy-row' },
                h('input', {
                  readOnly: true,
                  value: authUrl,
                  className: 'atg-input',
                  style: { direction: 'ltr', fontSize: 12 },
                  onClick: e => e.target.select()
                }),
                h('button', {
                  className: 'atg-btn',
                  onClick: handleCopy,
                  style: { whiteSpace: 'nowrap' }
                }, copied ? t('✅ کپی شد!') : t('📋 کپی لینک'))
              )
            ),

            // کادر وارد کردن کد و تایید
            h('div', { style: { display: 'flex', flexDirection: 'column', gap: 8, marginTop: 8 } },
              h('span', { style: { fontSize: 13, fontWeight: 600 } },
                t('۲. کد اعتبارسنجی (Authorization Code) دریافتی از گوگل را اینجا وارد کنید:')
              ),
              h('div', { style: { display: 'flex', gap: 10 } },
                h('input', {
                  className: 'atg-input',
                  placeholder: t('کد تایید Google (مثلاً 4/0A...)'),
                  value: code,
                  onChange: e => setCode(e.target.value)
                }),
                h('button', {
                  className: 'atg-btn atg-btn--primary',
                  onClick: handleSubmitCode,
                  disabled: submitting || !code.trim()
                }, submitting ? t('در حال ثبت...') : t('تایید و اتصال به Antigravity'))
              )
            )
          )
        )
      ) : h('div', { className: 'atg-card', style: { background: 'color-mix(in srgb, var(--atg-success) 8%, var(--atg-card))' } },
        h('h3', { className: 'atg-card-title', style: { color: 'var(--atg-success)' } }, t('✅ سیستم کاملاً آماده است')),
        h('p', { className: 'atg-desc' },
          t('ایجنت‌های DSH اکنون بدون هزینه API و مستقیماً از طریق Antigravity و اینترنت آزاد سرور فعالیت می‌کنند.')
        )
      )
    )
  )
}

function AntigravityNavIcon({ size = 18 }) {
  return h('span', { style: { display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: size, height: size } },
    h(PlanetIcon, { size })
  )
}

function AntigravityPill() {
  const [authed, setAuthed] = useState(null)

  useEffect(() => {
    let alive = true
    fetch('/antigravity/api/status')
      .then(r => r.json())
      .then(d => { if (alive) setAuthed(d?.authenticated === true) })
      .catch(() => { if (alive) setAuthed(false) })
    return () => { alive = false }
  }, [])

  return h('button', {
    className: 'atg-pill-btn',
    title: authed === true ? t('Antigravity: متصل') : t('Antigravity: نیاز به ورود (کلیک کنید)'),
    onClick: () => {
      const settingsBtn = document.querySelector('[aria-label*="\u062a\u0646\u0638\u06cc\u0645\u0627\u062a"], [aria-label*="Settings"]')
      if (settingsBtn) settingsBtn.click()
      setTimeout(() => {
        const tab = Array.from(document.querySelectorAll('[role="dialog"] button, [role="dialog"] [role="tab"]'))
          .find(el => el.textContent?.includes('Antigravity'))
        if (tab) tab.click()
      }, 150)
    }
  },
    h(PlanetIcon, { size: 14 }),
    h('span', { className: 'atg-pill-label' }, 'Antigravity'),
    h('span', {
      style: {
        width: 6, height: 6, borderRadius: '50%',
        background: authed === true ? '#34a853' : (authed === false ? '#ea4335' : '#fbbc05')
      }
    })
  )
}

const inject = ['slots', 'locale']

function apply(ctx) {
  ensureStyle()

  // دیکشنری‌ها را برای زبان فعال DSH ثبت می‌کنیم (en / fa / ar).
  t = ctx.locale.bind(NS)
  ctx.effect(() => ctx.locale.register(NS, 'en', EN_DICT), 'antigravity: en')
  ctx.effect(() => ctx.locale.register(NS, 'fa', FA_DICT), 'antigravity: fa')
  ctx.effect(() => ctx.locale.register(NS, 'ar', AR_DICT), 'antigravity: ar')

  // ثبت در نوار کناری پنجره تنظیمات
  ctx.slots.inject('settings.section', () => ctx.slots.register({
    name: 'settings.section',
    id: PANEL_ID,
    order: 35,
    label: () => t('اتصال Antigravity')
  }, AntigravityStudio))

  // مخفی کردن ردیف Antigravity از تب «مدل‌ها» تا فقط در تب اختصاصی خودش مدیریت شود
  if (typeof document !== 'undefined') {
    const hideInModels = () => {
      document.querySelectorAll('[role="dialog"] button').forEach(btn => {
        if (btn.textContent?.trim() === '\u0648\u06cc\u0631\u0627\u06cc\u0634' || btn.textContent?.trim() === 'Edit') {
          const row = btn.closest('div')?.parentElement
          if (row && row.textContent?.includes('Google Antigravity')) {
            row.style.display = 'none'
          }
        }
      })
    }
    new MutationObserver(hideInModels).observe(document.body, { childList: true, subtree: true })
  }
}

exports.inject=inject;
exports.apply=apply;
return module.exports}});