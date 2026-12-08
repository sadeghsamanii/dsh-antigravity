/**
 * dsh-antigravity — host half.
 * پل ارتباطی بین کلاینت وب DSH و سرویس لوکال antigravity-bridge (پورت 8085)
 */
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { spawn } from 'node:child_process'

export const name = 'antigravity'
export const inject = ['webServer', 'connection']

const BRIDGE_URL = process.env.ANTIGRAVITY_BRIDGE_URL || 'http://172.18.0.1:8085'
const ROUTE = '/antigravity/api'

// ── مسیرها — قابل حمل بین لینوکس، مک و ویندوز ────────────────────────────
// 🔴 قبلاً این مسیرها به یک پوشهٔ خانهٔ ثابت هاردکد شده بودند و پلاگین فقط
//    روی همان ماشین جواب می‌داد. حالا از پوشهٔ خانهٔ کاربر (و `DSH_HOME`)
//    ساخته می‌شوند تا روی هر سیستمی نصب شود.
function resolveDshHome() {
  if (process.env.DSH_HOME) return process.env.DSH_HOME
  const home = os.homedir() || process.env.HOME || process.env.USERPROFILE || ''
  if (!home) return path.join(process.cwd(), '.dsh')
  return path.join(home, '.dsh')
}

const DSH_HOME = resolveDshHome()

/** پروفایل فعال: از `DSH_PROFILE`، وگرنه web/desktop، وگرنه اولین موجود. */
function resolveProfile() {
  if (process.env.DSH_PROFILE) return process.env.DSH_PROFILE
  try {
    const dir = path.join(DSH_HOME, 'profiles')
    const names = fs.readdirSync(dir).filter(name => {
      try {
        return fs.statSync(path.join(dir, name)).isDirectory()
      } catch {
        return false
      }
    })
    for (const preferred of ['web', 'desktop']) {
      if (names.includes(preferred)) return preferred
    }
    if (names.length) return names[0]
  } catch {
    /* پوشهٔ پروفایل‌ها نخواندنی */
  }
  return 'web'
}

const PROFILE = resolveProfile()
const PATCH_FILE = path.join(DSH_HOME, 'profiles', PROFILE, 'cordis.patch.yml')
/**
 * پوشهٔ دادهٔ خود پلاگین.
 * 🔴 این‌جا از محل استاندارد نصب DSH ساخته می‌شود (`<dsh>/plugins/<name>/data`)
 *    تا مستقل از اینکه فایل از `src/` اجرا شود یا از `lib/`، درست باشد.
 */
const PLUGIN_DIR = process.env.ANTIGRAVITY_PLUGIN_DIR
  || path.join(DSH_HOME, 'plugins', 'dsh-antigravity')
const PLUGIN_DATA_DIR = path.join(PLUGIN_DIR, 'data')

/** فایل پشتیبانِ وضعیت فعال/غیرفعال یک provider. */
function disabledFile(providerId) {
  return path.join(DSH_HOME, `.disabled-${providerId}.json`)
}

function isProviderEnabled(ctx, providerId = 'antigravity') {
  const editor = ctx?.get?.('configEditor')
  if (editor) {
    try {
      const rows = editor.configuration()
      const row = rows.find(item => item.entry.options.id === 'llm-pi-ai')
      const providers = row?.override?.providers ?? row?.inherited?.providers ?? {}
      return Boolean(providers[providerId])
    } catch {}
  }
  try {
    if (!fs.existsSync(PATCH_FILE)) return false
    const content = fs.readFileSync(PATCH_FILE, 'utf8')
    return new RegExp(`^      ${providerId}:`, 'm').test(content)
  } catch (e) {
    return true
  }
}

async function setProviderEnabled(ctx, providerId, enabled) {
  const backupFile = disabledFile(providerId)
  const editor = ctx?.get?.('configEditor')
  if (!editor) return false
  const entry = editor.entries().find(row => row.options.id === 'llm-pi-ai')
  if (!entry) return false
  await editor.edit(entry, current => {
    const providers = { ...(current?.providers || {}) }
    if (!enabled) {
      if (providers[providerId]) {
        fs.writeFileSync(backupFile, JSON.stringify(providers[providerId], null, 2), 'utf8')
        delete providers[providerId]
      }
    } else {
      if (!providers[providerId] && fs.existsSync(backupFile)) {
        providers[providerId] = JSON.parse(fs.readFileSync(backupFile, 'utf8'))
      }
    }
    return { ...current, providers }
  })
  return true
}

/** پرچم خروج محلی: پل میزبان اندپوینت خروج ندارد، پس خودمان وضعیت را نگه می‌داریم. */
const AUTH_STATE_FILE = process.env.ANTIGRAVITY_STATE
  || path.join(PLUGIN_DATA_DIR, 'auth.json')

function readAuthState() {
  try {
    return JSON.parse(fs.readFileSync(AUTH_STATE_FILE, 'utf8'))
  } catch {
    return {}
  }
}

function writeAuthState(next) {
  try {
    fs.mkdirSync(path.dirname(AUTH_STATE_FILE), { recursive: true })
    fs.writeFileSync(AUTH_STATE_FILE, JSON.stringify(next, null, 2), 'utf8')
  } catch {}
  return next
}

/** نام نمایشی فارسی برای شناسهٔ مدل‌های آنتیگرویتی. */
function modelDisplayName(id) {
  const known = {
    'gemini-3.8-flash-high': 'Gemini 3.8 Flash — High',
    'gemini-3.8-flash-medium': 'Gemini 3.8 Flash — Medium',
    'gemini-3.8-flash-low': 'Gemini 3.8 Flash — Low',
    'gemini-2.5-flash': 'Gemini 2.5 Flash',
    'gemini-2.5-pro': 'Gemini 2.5 Pro',
    'claude-sonnet-4-6': 'Claude Sonnet 4.6',
    'claude-opus-4-6-thinking': 'Claude Opus 4.6 (Thinking)',
    'gpt-oss-120b-medium': 'GPT-OSS 120B',
  }
  if (known[id]) return known[id]
  // ناشناخته: شناسه را خوانا کن
  return id.split('-').map(part => (part.length <= 3 ? part.toUpperCase() : part.charAt(0).toUpperCase() + part.slice(1))).join(' ')
}

/** آیا این مدل تصویر می‌گیرد؟ (جمینی و کلود بله، gpt-oss نه) */
function modelInputs(id) {
  if (id.startsWith('gpt-oss')) return ['text']
  return ['text', 'image']
}

function providerDefaults() {
  return {
    displayName: 'Antigravity (گوگل)',
    apiKeyEnv: 'ANTIGRAVITY_TOKEN',
    api: 'openai-completions',
    baseURL: 'http://172.18.0.1:8085/v1',
  }
}

/** فهرست واقعی مدل‌ها را از خود سرویس آنتیگرویتی می‌خواند. */
async function fetchBridgeModels() {
  const res = await fetch(`${BRIDGE_URL}/v1/models`, { signal: AbortSignal.timeout(15000) })
  if (!res.ok) throw new Error(`سرویس مدل‌ها را نداد (HTTP ${res.status})`)
  const data = await res.json()
  const rows = Array.isArray(data?.data) ? data.data : []
  return rows
    .map(row => ({ id: String(row?.id ?? '').trim(), name: modelDisplayName(String(row?.id ?? '').trim()), input: modelInputs(String(row?.id ?? '')) }))
    .filter(row => row.id !== '')
}

/** نوشتن فهرست مدل‌ها در provider آنتیگرویتی (منبع حقیقت: llm-pi-ai). */
async function writeAntigravityModels(ctx, models) {
  const editor = ctx?.get?.('configEditor')
  if (!editor) throw new Error('configEditor در دسترس نیست')
  const entry = editor.entries().find(row => row.options.id === 'llm-pi-ai')
  if (!entry) throw new Error('ردیف llm-pi-ai در این پروفایل نیست')
  const backupFile = disabledFile('antigravity')
  await editor.edit(entry, current => {
    const providers = { ...(current?.providers || {}) }
    let base = providers.antigravity || null
    if (!base && fs.existsSync(backupFile)) {
      try { base = JSON.parse(fs.readFileSync(backupFile, 'utf8')) } catch { base = null }
    }
    providers.antigravity = { ...providerDefaults(), ...(base || {}), models }
    return { ...current, providers }
  })
  return models
}

// ══════════════════════════════════════════════════════════════════════════
// شناسایی CLI
// ══════════════════════════════════════════════════════════════════════════
// کاربر می‌خواهد پلاگین خودش بفهمد CLI نصب است یا نه و کجاست، و اگر نبود
// دستور نصب را نشان دهد. **اجرای خودکار نصب عمداً انجام نمی‌شود**: نصب یک
// باینری از سازندهٔ ثالث از داخل یک پلاگین، ریسک زنجیرهٔ تأمین است.
//
// 🔴 نام اجراپذیر `antigravity` نیست، **`agy`** است (تأییدشده: `agy --version`
//    ⇒ 1.5.19). گشتن دنبال «antigravity» روی PATH همیشه شکست می‌خورد.
const CLI_SPEC = {
  id: 'agy',
  label: 'Antigravity CLI (agy)',
  executable: 'agy',
  homeEnv: 'AGY_HOME',
  docs: 'https://antigravity.google/docs/',
  commonDirs() {
    const home = os.homedir()
    const out = []
    if (process.platform === 'win32') {
      const local = process.env.LOCALAPPDATA
      if (local) out.push(path.join(local, 'agy', 'bin'))
      out.push(path.join(home, 'AppData', 'Local', 'agy', 'bin'))
    } else if (process.platform === 'darwin') {
      out.push(path.join(home, '.local', 'bin'))
      out.push('/usr/local/bin')
      out.push('/opt/homebrew/bin')
      out.push(path.join(home, 'Library', 'Application Support', 'agy', 'bin'))
    } else {
      out.push(path.join(home, '.local', 'bin'))
      out.push(path.join(home, '.agy', 'bin'))
      out.push('/usr/local/bin')
      out.push('/opt/agy/bin')
    }
    return out.filter(Boolean)
  },
  /** نسخهٔ فارسی همان راهنما — پنل فارسی است. */
  installHintFa() {
    if (process.platform === 'win32') {
      return 'Google Antigravity را از https://antigravity.google/download/ نصب کن — agy.exe را در %LOCALAPPDATA%\\agy\\bin می‌گذارد. همان پوشه را به PATH اضافه کن یا AGY_HOME را روی ریشهٔ نصب بگذار.'
    }
    return 'Google Antigravity را از https://antigravity.google/download/ برای سیستم‌عاملت نصب کن، سپس باینری agy را روی PATH بگذار (یا AGY_HOME را تنظیم کن) و اجراپذیرش کن: chmod +x agy'
  },
  installHint() {
    if (process.platform === 'win32') {
      return 'Install Google Antigravity from https://antigravity.google/download/ — it places agy.exe under %LOCALAPPDATA%\\agy\\bin. Add that folder to PATH, or set AGY_HOME to the install root.'
    }
    return 'Install Google Antigravity from https://antigravity.google/download/ for your platform, then put the agy binary on PATH (or set AGY_HOME) and make it executable with: chmod +x agy'
  },
}

const CLI_STATE_FILE = () => path.join(PLUGIN_DATA_DIR, 'cli.json')

function readCliOverride() {
  try {
    const data = JSON.parse(fs.readFileSync(CLI_STATE_FILE(), 'utf8'))
    return typeof data?.path === 'string' && data.path ? data.path : null
  } catch {
    return null
  }
}

function writeCliOverride(filePath) {
  try {
    fs.mkdirSync(PLUGIN_DATA_DIR, { recursive: true })
    fs.writeFileSync(CLI_STATE_FILE(), JSON.stringify({ path: filePath, savedAt: new Date().toISOString() }, null, 2), 'utf8')
    return true
  } catch {
    return false
  }
}

/** آیا این مسیر یک فایل اجراپذیر است؟ (روی ویندوز فقط وجود فایل کافی است) */
function isExecutableFile(candidate) {
  try {
    const st = fs.statSync(candidate)
    if (!st.isFile()) return false
    if (process.platform !== 'win32') fs.accessSync(candidate, fs.constants.X_OK)
    return true
  } catch {
    return false
  }
}

/** گشتن یک نام اجراپذیر در PATH — بدون صدا زدن شل. */
function findOnPath(name) {
  const exts = process.platform === 'win32'
    ? (process.env.PATHEXT || '.EXE;.CMD;.BAT;.COM').split(';').filter(Boolean)
    : ['']
  const dirs = (process.env.PATH || '').split(path.delimiter).filter(Boolean)
  for (const dir of dirs) {
    for (const ext of exts) {
      const candidate = path.join(dir, name + ext.toLowerCase())
      if (isExecutableFile(candidate)) return candidate
    }
  }
  return null
}

function cliCandidates() {
  const list = []
  const override = readCliOverride()
  if (override) list.push({ path: override, source: 'user' })
  if (process.env[CLI_SPEC.homeEnv]) {
    list.push({ path: path.join(process.env[CLI_SPEC.homeEnv], 'bin', CLI_SPEC.executable), source: 'env' })
  }
  const onPath = findOnPath(CLI_SPEC.executable)
  if (onPath) list.push({ path: onPath, source: 'path' })
  for (const dir of CLI_SPEC.commonDirs()) {
    list.push({ path: path.join(dir, CLI_SPEC.executable), source: 'common' })
  }
  return list
}

/** نسخه را با `--version` می‌خواند؛ اگر نشد null. هرگز خطا پرت نمی‌کند. */
function probeCliVersion(filePath) {
  return new Promise(resolve => {
    // روی ویندوز یک shim مثل `.cmd` بدون شل اجرا نمی‌شود.
    const needsShell = process.platform === 'win32' && /\.(cmd|bat)$/i.test(filePath)
    if (needsShell && /["\r\n]/.test(filePath)) return resolve(null)
    const command = needsShell ? `"${filePath}"` : filePath
    let child
    try {
      child = spawn(command, ['--version'], {
        shell: needsShell,
        windowsHide: true,
        timeout: 8000,
        stdio: ['ignore', 'pipe', 'pipe'],
      })
    } catch {
      return resolve(null)
    }
    let out = ''
    const done = value => {
      try { child.kill() } catch { /* already gone */ }
      resolve(value)
    }
    child.stdout?.on('data', chunk => { out += chunk })
    child.stderr?.on('data', chunk => { out += chunk })
    child.on('error', () => done(null))
    child.on('close', () => {
      const match = out.match(/\d+\.\d+(?:\.\d+)?(?:-[\w.]+)?/)
      done(match ? match[0] : (out.trim().split('\n')[0]?.slice(0, 60) || null))
    })
  })
}

async function cliStatus() {
  const candidates = cliCandidates()
  for (const candidate of candidates) {
    if (!isExecutableFile(candidate.path)) continue
    return {
      id: CLI_SPEC.id,
      label: CLI_SPEC.label,
      found: true,
      path: candidate.path,
      source: candidate.source,
      version: await probeCliVersion(candidate.path),
      installHint: CLI_SPEC.installHint(),
      installHintFa: CLI_SPEC.installHintFa(),
      docs: CLI_SPEC.docs,
      platform: process.platform,
      checked: candidates.length,
    }
  }
  return {
    id: CLI_SPEC.id,
    label: CLI_SPEC.label,
    found: false,
    path: null,
    source: null,
    version: null,
    installHint: CLI_SPEC.installHint(),
    docs: CLI_SPEC.docs,
    platform: process.platform,
    checked: candidates.length,
    searched: candidates.map(c => c.path),
  }
}

/** ثبت مسیر دستی کاربر. فقط مسیرهای اجراپذیر پذیرفته می‌شوند. */
async function setCliPath(rawPath) {
  const value = typeof rawPath === 'string' ? rawPath.trim() : ''
  if (!value) return { ok: false, error: 'مسیر خالی است' }
  if (/["\r\n]/.test(value)) return { ok: false, error: 'مسیر شامل کاراکتر غیرمجاز است' }
  if (!path.isAbsolute(value)) return { ok: false, error: 'مسیر باید مطلق باشد' }
  if (!isExecutableFile(value)) return { ok: false, error: `فایل اجراپذیر پیدا نشد: ${value}` }
  if (!writeCliOverride(value)) return { ok: false, error: 'ذخیرهٔ مسیر ممکن نشد' }
  return { ok: true, ...(await cliStatus()) }
}

async function forwardRequest(req, res, rawPath, ctx) {
  // نرمال‌سازی مسیر: اسلش انتهایی و اسلش دوتایی باعث ۴۰۴ پل می‌شد.
  const path = `/${String(rawPath || '').split('?')[0].split('/').filter(Boolean).join('/')}`

  // 0) شناسایی CLI — پیش از پروکسی به پل، چون محلی است
  if (path === '/cli') {
    const json = (status, payload) => {
      res.writeHead(status, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' })
      res.end(JSON.stringify(payload))
    }
    if (req.method === 'GET') return json(200, await cliStatus())
    if (req.method === 'POST') {
      const chunks = []
      for await (const chunk of req) chunks.push(chunk)
      let body = {}
      try { body = JSON.parse(Buffer.concat(chunks).toString('utf8')) } catch { /* بدنهٔ نامعتبر */ }
      const result = await setCliPath(body?.path)
      return json(result.ok ? 200 : 400, result)
    }
  }

  if (path === '/toggle' && req.method === 'POST') {
    const chunks = []
    for await (const chunk of req) chunks.push(chunk)
    let body = {}
    try { body = JSON.parse(Buffer.concat(chunks).toString('utf8')) } catch {}
    const nextEnabled = Boolean(body.enabled)
    let synced = null
    if (nextEnabled) writeAuthState({ ...readAuthState(), signedOut: false })
    if (nextEnabled) {
      // هنگام فعال‌سازی، فهرست مدل‌ها را از خود سرویس تازه می‌کنیم.
      try { synced = await writeAntigravityModels(ctx, await fetchBridgeModels()) } catch {}
    }
    const ok = await setProviderEnabled(ctx, 'antigravity', nextEnabled)
    res.writeHead(200, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' })
    res.end(JSON.stringify({
      ok,
      enabled: isProviderEnabled(ctx, 'antigravity'),
      models: synced ?? undefined,
      message: nextEnabled
        ? (synced === null
            ? 'مدل‌های Antigravity فعال شدند (فهرست تازه از سرویس خوانده نشد؛ از دکمهٔ «به‌روزرسانی مدل‌ها» استفاده کنید).'
            : `${synced.length} مدل واقعی از سرویس آنتیگرویتی خوانده و فعال شد.`)
        : 'مدل‌های Antigravity غیرفعال شدند و از لیست انتخابگر چت حذف گردیدند.'
    }))
    return
  }

  // به‌روزرسانی دستی فهرست مدل‌ها از خود سرویس.
  if (path === '/models/sync' && req.method === 'POST') {
    try {
      const models = await writeAntigravityModels(ctx, await fetchBridgeModels())
      await setProviderEnabled(ctx, 'antigravity', true)
      writeAuthState({ ...readAuthState(), signedOut: false })
      res.writeHead(200, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' })
      res.end(JSON.stringify({ ok: true, models, message: `${models.length} مدل از سرویس خوانده و ثبت شد.` }))
    } catch (error) {
      res.writeHead(502, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' })
      res.end(JSON.stringify({ ok: false, error: `خواندن مدل‌ها ناموفق بود: ${error.message}` }))
    }
    return
  }

  // خروج از حساب: اگر پل اندپوینت خروج داشت از آن استفاده می‌کنیم، وگرنه
  // حساب را از DSH قطع می‌کنیم و راه لغو کامل را نشان می‌دهیم.
  if (path === '/logout' && req.method === 'POST') {
    let bridgeLogout = false
    for (const candidate of ['/api/antigravity/logout', '/logout', '/api/logout']) {
      try {
        const attempt = await fetch(`${BRIDGE_URL}${candidate}`, { method: 'POST', signal: AbortSignal.timeout(8000) })
        if (attempt.ok) { bridgeLogout = true; break }
      } catch {}
    }
    await setProviderEnabled(ctx, 'antigravity', false)
    writeAuthState({ ...readAuthState(), signedOut: true, signedOutAt: new Date().toISOString() })
    res.writeHead(200, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' })
    res.end(JSON.stringify({
      ok: true,
      bridgeLogout,
      enabled: isProviderEnabled(ctx, 'antigravity'),
      message: bridgeLogout
        ? 'از حساب خارج شدید و مدل‌ها از DSH برداشته شدند.'
        : 'حساب از DSH قطع شد و مدل‌ها از لیست برداشته شدند. توکن روی سرویس میزبان باقی می‌ماند؛ برای لغو کامل دسترسی، از myaccount.google.com/permissions استفاده کنید.',
      revokeUrl: 'https://myaccount.google.com/permissions',
    }))
    return
  }

  try {
    const url = `${BRIDGE_URL}/api/antigravity${path}`
    const method = req.method
    const headers = { 'content-type': 'application/json' }
    
    let body = undefined
    if (method === 'POST') {
      const chunks = []
      for await (const chunk of req) chunks.push(chunk)
      body = Buffer.concat(chunks).toString('utf8')
    }

    const resp = await fetch(url, {
      method,
      headers,
      body: method === 'POST' ? body : undefined
    })

    let data = await resp.text()
    if (path.endsWith('/login/submit') && resp.ok) {
      const state = readAuthState()
      writeAuthState({ ...state, signedOut: false, signedInAt: new Date().toISOString() })
      await setProviderEnabled(ctx, 'antigravity', true)
    }
    if (path === '/status' && resp.ok) {
      try {
        const parsed = JSON.parse(data)
        parsed.enabled = isProviderEnabled(ctx, 'antigravity')
        // اگر کاربر از DSH خارج شده باشد، همان را نشان بده — ولی حقیقت پل را
        // هم بگو تا پنهان‌کاری نشود.
        const auth = readAuthState()
        parsed.bridgeAuthenticated = parsed.authenticated === true
        if (auth.signedOut === true) {
          parsed.authenticated = false
          parsed.email = ''
          parsed.models = []
          parsed.signedOut = true
          parsed.signedOutAt = auth.signedOutAt ?? null
        } else {
          parsed.signedOut = false
        }
        // اگر فهرست مدل‌ها در پیکربندی DSH تازه‌تر است، همان را نشان بده
        // (فهرست پل ممکن است قدیمی/خلاصه باشد).
        const editor = ctx?.get?.('configEditor')
        const row = editor?.configuration?.().find(item => item.entry?.options?.id === 'llm-pi-ai')
        const providers = row?.override?.providers ?? row?.inherited?.providers ?? {}
        const configured = providers?.antigravity?.models
        if (Array.isArray(configured) && configured.length > 0) {
          parsed.models = configured.map(model => model.id ?? model)
          parsed.modelSource = 'plugin'
        }
        data = JSON.stringify(parsed)
      } catch {}
    }
    res.writeHead(resp.status, {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store'
    })
    res.end(data)
  } catch (err) {
    res.writeHead(502, { 'content-type': 'application/json; charset=utf-8' })
    res.end(JSON.stringify({
      ok: false,
      error: `عدم ارتباط با پل آنتی‌گرویتی (${BRIDGE_URL}): ${err.message}`
    }))
  }
}

export function apply(ctx) {
  ctx.inject(['webServer'], routeCtx => {
    routeCtx.effect(
      () => routeCtx.webServer.register({
        kind: 'prefix',
        path: ROUTE,
        handler: (req, res) => {
          const url = new URL(req.url, 'http://localhost')
          const subpath = url.pathname.replace(ROUTE, '') || '/'
          return forwardRequest(req, res, subpath, ctx)
        }
      }),
      'antigravity: routes'
    )
  })

  ctx.logger?.info?.('dsh-antigravity: پلاگین فعال شد (پل اتصال: %s)', BRIDGE_URL)
}
