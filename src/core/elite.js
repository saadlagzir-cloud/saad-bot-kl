// 𝐒𝐀𝐀𝐃 𝐁𝐎𝐓 - نظام النخبة (الصلاحية الوحيدة في البوت)
//
// - النخبة: قائمة أرقام محفوظة في data/elite.json
// - رقم البوت المربوط يُضاف تلقائياً كنخبة محمية (ما ينشال بالأمر)
// - النخبة تقدر تستخدم كل الأوامر، وغير النخبة تقدر تستخدم الأوامر "المفتوحة" فقط

import fs from 'fs'
import path from 'path'

const DATA_DIR = path.join(process.cwd(), 'data')
const FILE = path.join(DATA_DIR, 'elite.json')

// ─────────────────────────────────────────────────────────────
// الأوامر المفتوحة (آمنة وما تضر): تشتغل لأي أحد بدون نخبة.
// الأسماء هي أسماء ملفات البلغنات. أي بلغن مو هنا = للنخبة فقط.
// تقدر تضيف/تشيل منها، أو تحط `handler.open = true` داخل أي بلغن.
// ─────────────────────────────────────────────────────────────
export const OPEN_PLUGINS = new Set([
  // معلومات وقوائم
  'اوامر.js', 'المطور.js', 'تعريف-SAAD-HTML.js', 'saad-owner-details.js',
  'info.js', 'saad-server-status.js', 'saad-server-status-rich.js',
  'saadrich.js', 'saad-interactive-card.js', 'dev-conn-only.js',
  'تسجيل.js', 'بلاغ.js', 'حاسبة-SAAD.js',

  // ألعاب
  'quiz.js', 'sonk.js', 'xo.js', 'بيانو.js', 'تربيع.js',
  'دوده-حاسبه-ستايل-SAAD.js', 'سونيك.js', 'سياره.js', 'شطرنج.js',
  'كراش.js', 'ماريو.js', 'saad-question-flow.js',

  // تحميل وبحث
  'github.js', 'npm.js', 'spotify.js', 'بينترست.js', 'edit.js', 'download-edit.js',

  // ستيكرات وتحويل
  'hzmh.js', 'saad-huqooq-sticker.js', 'saad-soundsticker-audio-file.js', 'س.js',
  'لصوت.js', 'لصوره.js', 'لرابط.js', 'روابط.js',

  // عروض الرسائل التجريبية
  'label.js', 'm.js', 'mu.js', 'poul.js', 'rh.js', 'ui.js', 'testai.js',
])

// ─────────────────────────────────────────────────────────────
// تخزين
// ─────────────────────────────────────────────────────────────
const digits = (v) => String(v ?? '').split('@')[0].split(':')[0].replace(/\D/g, '')

let state = null

function ensureDir() {
  try { fs.mkdirSync(DATA_DIR, { recursive: true }) } catch {}
}

function load() {
  if (state) return state
  let raw = {}
  try { raw = JSON.parse(fs.readFileSync(FILE, 'utf8')) } catch {}
  state = {
    bot: [...new Set((Array.isArray(raw.bot) ? raw.bot : []).map(digits).filter(Boolean))],
    list: [...new Set((Array.isArray(raw.list) ? raw.list : []).map(digits).filter(Boolean))],
  }
  return state
}

function save() {
  ensureDir()
  const tmp = `${FILE}.tmp`
  fs.writeFileSync(tmp, JSON.stringify(state, null, 2))
  fs.renameSync(tmp, FILE)
}

// ─────────────────────────────────────────────────────────────
// الواجهة
// ─────────────────────────────────────────────────────────────
export const normalizeNumber = digits

/** هل أي واحد من هذي الأرقام/المعرّفات نخبة؟ */
export function isEliteAny(values = []) {
  const { bot, list } = load()
  const all = new Set([...bot, ...list])
  return values.map(digits).filter(Boolean).some((n) => all.has(n))
}

export function listElite() {
  const { bot, list } = load()
  return {
    bot: [...bot],
    list: list.filter((n) => !bot.includes(n)),
  }
}

export function isProtected(value) {
  return load().bot.includes(digits(value))
}

/** إضافة نخبة. ترجع الأرقام اللي انضافت فعلاً (الجديدة فقط). */
export function addElite(values = []) {
  const s = load()
  const added = []
  for (const v of [values].flat()) {
    const n = digits(v)
    if (n && !s.bot.includes(n) && !s.list.includes(n)) {
      s.list.push(n)
      added.push(n)
    }
  }
  if (added.length) save()
  return added
}

/** إزالة نخبة. أرقام البوت المحمية ما تنشال. */
export function removeElite(values = []) {
  const s = load()
  const removed = []
  const blocked = []
  for (const v of [values].flat()) {
    const n = digits(v)
    if (!n) continue
    if (s.bot.includes(n)) { blocked.push(n); continue }
    if (s.list.includes(n)) {
      s.list = s.list.filter((x) => x !== n)
      removed.push(n)
    }
  }
  if (removed.length) save()
  return { removed, blocked }
}

/**
 * يُستدعى عند ربط البوت: رقم البوت (والـ LID إن وجد) يصير نخبة تلقائياً ومحمية.
 */
export function registerBotElite(conn) {
  const user = conn?.user || conn?.authState?.creds?.me || {}
  const ids = [user.id, user.jid, user.lid].map(digits).filter(Boolean)
  if (!ids.length) return []
  const s = load()
  const added = []
  for (const n of new Set(ids)) {
    if (!s.bot.includes(n)) { s.bot.push(n); added.push(n) }
    // لو كان مسجل كنخبة عادية، ننقله للمحمية
    s.list = s.list.filter((x) => x !== n)
  }
  if (added.length) save()
  return added
}

/** إنشاء الملف لو ما كان موجود */
export function initElite() {
  load()
  if (!fs.existsSync(FILE)) save()
}
