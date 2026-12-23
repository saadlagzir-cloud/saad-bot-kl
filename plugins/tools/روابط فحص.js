// ╭━━〔 𝐒𝐀𝐀𝐃 𝐁𝐎𝐓 〕━━╮
// │ PLUGIN : LINK MANAGER (CHECK / SET / REPLACE)
// ╰━━━━━━━━━━━━━━━━━━╯
// المسار: plugins/index/saadlinks.js
// الأوامر:
//   .روابط                      ← عرض + فحص روابط البوت الأساسية
//   .فحص_روابط                  ← فحص كل الروابط داخل plugins/index/
//   .ضبط_رابط logo|channel|group <رابط>   ← تغيير رابط أساسي عن بعد
//   .استبدال_رابط <قديم> <جديد> ← استبدال رابط في كل ملفات الإضافات (بتأكيد)
//   .تأكيد_رابط                 ← تأكيد الاستبدال
// الصلاحية: النخبة فقط (تُطبّق مركزياً في handler.js)
// المكتبات: node-fetch (موجودة في package.json)

import fs from 'fs';
import path from 'path';
import fetch from 'node-fetch'; // config.js يستبدل global.fetch بـ node-fetch، فنستورده صراحة

const STORE = path.join(process.cwd(), 'data', 'saad-links.json');
const PLUGINS_DIR = fs.existsSync(path.join(process.cwd(), 'plugins', 'index'))
  ? path.join(process.cwd(), 'plugins', 'index')
  : path.join(process.cwd(), 'plugins');
const BACKUP_DIR = path.join(process.cwd(), 'temp', 'link-backups');

const MAX_SCAN_URLS = 80;
const CONCURRENCY = 5;
const CONFIRM_TTL = 60 * 1000; // دقيقة واحدة

const KEYS = {
  logo:    { global: 'saadProfileImage', label: 'LOGO IMAGE', image: true,  def: '' },
  channel: { global: 'saadChannelUrl',   label: 'CHANNEL',    image: false, def: 'https://whatsapp.com/channel/0029Vb9DhLNBfxo8xIU22K2p' },
  group:   { global: 'saadGroupUrl',     label: 'GROUP',      image: false, def: 'https://chat.whatsapp.com/G1RxSCWaAgF893udylbZIH?s=cl&p=a&iam=2' }
};

// ───────── التخزين ─────────
const loadStore = () => {
  try { return JSON.parse(fs.readFileSync(STORE, 'utf8')); } catch { return {}; }
};
const saveStore = (data) => {
  fs.mkdirSync(path.dirname(STORE), { recursive: true });
  fs.writeFileSync(STORE, JSON.stringify(data, null, 2));
};
const applyStore = () => {
  const saved = loadStore();
  for (const [k, c] of Object.entries(KEYS)) {
    if (saved[k]) global[c.global] = saved[k];
    else if (!global[c.global]) global[c.global] = c.def;
  }
};
applyStore(); // يُنفّذ عند تحميل الإضافة (بدون setInterval أو مستمعين)

// ───────── أدوات ─────────
const numOf = (jid = '') => String(jid).split('@')[0].split(':')[0];
const mask = (u) => (u.includes('?') ? u.split('?')[0] + '?…' : u);
const isHttp = (u) => /^https?:\/\/\S+$/i.test(u || '');

const checkUrl = async (url, wantImage = false) => {
  const run = async (method) => {
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), 8000);
    try {
      return await fetch(url, {
        method,
        signal: ctrl.signal,
        redirect: 'follow',
        headers: { 'User-Agent': 'Mozilla/5.0 SAAD-BOT' }
      });
    } finally { clearTimeout(t); }
  };
  try {
    let res = await run('HEAD');
    if (!res.ok) { res.body?.destroy?.(); res = await run('GET'); }
    const type = res.headers.get('content-type') || '';
    res.body?.destroy?.();
    const ok = res.ok && (!wantImage || /^image\//i.test(type));
    return { ok, status: res.status, type };
  } catch (e) {
    return { ok: false, status: 'ERR', type: '' };
  }
};

const walkPlugins = (dir) => {
  let out = [];
  if (!fs.existsSync(dir)) return out;
  for (const f of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, f.name);
    if (f.isDirectory()) out = out.concat(walkPlugins(p));
    else if (/\.(js|mjs)$/i.test(f.name)) out.push(p);
  }
  return out;
};

const box = (title, lines) =>
  `╭━━〔 𝐒𝐀𝐀𝐃 𝐁𝐎𝐓 〕━━╮\n│ ${title}\n│\n${lines.map((l) => '│ ' + l).join('\n')}\n╰━━━━━━━━━━━━━━━━━━╯`;

// ───────── المعالج ─────────
const handler = async (m, { conn, text, args, usedPrefix, command }) => {
  try {
    const sender = numOf(m.sender);

    global.saadLinkPending = global.saadLinkPending || {};
    const cmd = command.toLowerCase();

    // ═══ .روابط ═══
    if (cmd === 'روابط' || cmd === 'saadlinks') {
      const lines = [];
      for (const [k, c] of Object.entries(KEYS)) {
        const val = global[c.global];
        if (!isHttp(val)) {
          lines.push(`⚪ ${c.label} (${k}) : غير مضبوط`);
          continue;
        }
        const r = c.global === 'saadProfileImage' || !/whatsapp\.com/i.test(val)
          ? await checkUrl(val, c.image)
          : { ok: true, status: 'WA', type: '' };
        lines.push(`${r.ok ? '🟢' : '🔴'} ${c.label} (${k}) : ${r.status}`);
        lines.push(`   ${mask(val)}`);
      }
      lines.push('');
      lines.push(`تغيير: ${usedPrefix}ضبط_رابط logo <رابط>`);
      lines.push(`فحص الكل: ${usedPrefix}فحص_روابط`);
      lines.push('ملاحظة: روابط واتساب لا يمكن التحقق منها عن بعد.');
      return m.reply(box('🔗 LINKS STATUS', lines));
    }

    // ═══ .ضبط_رابط ═══
    if (cmd === 'ضبط_رابط') {
      const key = (args[0] || '').toLowerCase();
      const url = args[1];
      if (!KEYS[key] || !isHttp(url)) {
        return m.reply(box('⚙️ SET LINK', [
          `${usedPrefix}${command} logo <رابط الصورة>`,
          `${usedPrefix}${command} channel <رابط القناة>`,
          `${usedPrefix}${command} group <رابط المجموعة>`
        ]));
      }
      const c = KEYS[key];
      const isWA = /whatsapp\.com/i.test(url);
      if (!isWA) {
        const r = await checkUrl(url, c.image);
        if (!r.ok) {
          return m.reply(box('❌ LINK REJECTED', [
            `الحالة: ${r.status}`,
            c.image ? `النوع: ${r.type || 'unknown'} (لازم صورة مباشرة)` : 'الرابط لا يعمل.',
            'لم يتم حفظ أي تغيير.'
          ]));
        }
      }
      const saved = loadStore();
      saved[key] = url;
      saveStore(saved);
      global[c.global] = url;
      return m.reply(box('✅ LINK UPDATED', [
        `${c.label} → تم التحديث فورًا`,
        mask(url)
      ]));
    }

    // ═══ .فحص_روابط ═══
    if (cmd === 'فحص_روابط') {
      await conn.sendMessage(m.chat, { react: { text: '🔎', key: m.key } });
      const files = walkPlugins(PLUGINS_DIR);
      const map = new Map(); // url -> Set(files)
      for (const f of files) {
        let src = '';
        try { src = fs.readFileSync(f, 'utf8'); } catch { continue; }
        const found = src.match(/https?:\/\/[^\s'"`)<>\\]+/g) || [];
        for (const u of found) {
          const url = u.replace(/[.,;]+$/, '');
          if (url.includes('${') || /localhost|127\.0\.0\.1|w3\.org|schema/i.test(url)) continue;
          if (!map.has(url)) map.set(url, new Set());
          map.get(url).add(path.basename(f));
        }
      }
      let urls = [...map.keys()];
      const total = urls.length;
      urls = urls.slice(0, MAX_SCAN_URLS);

      const results = [];
      for (let i = 0; i < urls.length; i += CONCURRENCY) {
        const batch = urls.slice(i, i + CONCURRENCY);
        const res = await Promise.all(batch.map(async (u) => {
          if (/whatsapp\.com/i.test(u)) return { u, ok: true, status: 'WA' };
          const r = await checkUrl(u, false);
          return { u, ...r };
        }));
        results.push(...res);
      }

      const bad = results.filter((r) => !r.ok);
      const lines = [
        `ملفات: ${files.length} | روابط: ${total} | تم فحص: ${urls.length}`,
        `🟢 سليم: ${results.length - bad.length} | 🔴 معطّل: ${bad.length}`,
        ''
      ];
      for (const b of bad.slice(0, 15)) {
        lines.push(`🔴 ${b.status} ${mask(b.u)}`);
        lines.push(`   ← ${[...map.get(b.u)].slice(0, 3).join(', ')}`);
      }
      if (bad.length > 15) lines.push(`… و ${bad.length - 15} رابط آخر`);
      if (total > urls.length) lines.push(`⚠️ تم تجاهل ${total - urls.length} رابط (حد الفحص)`);
      if (bad.length) {
        lines.push('');
        lines.push(`للاستبدال: ${usedPrefix}استبدال_رابط <القديم> <الجديد>`);
      }
      await conn.sendMessage(m.chat, { react: { text: bad.length ? '⚠️' : '✅', key: m.key } });
      return m.reply(box('🛰 FULL SCAN REPORT', lines));
    }

    // ═══ .استبدال_رابط ═══
    if (cmd === 'استبدال_رابط') {
      const oldUrl = args[0];
      const newUrl = args[1];
      if (!isHttp(oldUrl) || !isHttp(newUrl)) {
        return m.reply(box('♻️ REPLACE LINK', [
          `${usedPrefix}${command} <الرابط القديم> <الرابط الجديد>`,
          'يستبدل الرابط في كل ملفات plugins/index/',
          'يتطلب تأكيد صريح وتؤخذ نسخة احتياطية.'
        ]));
      }
      const hits = walkPlugins(PLUGINS_DIR).filter((f) => {
        try { return fs.readFileSync(f, 'utf8').includes(oldUrl); } catch { return false; }
      });
      if (!hits.length) {
        return m.reply(box('ℹ️ NOT FOUND', ['الرابط القديم غير موجود في أي ملف.']));
      }
      global.saadLinkPending[sender] = { oldUrl, newUrl, files: hits, expires: Date.now() + CONFIRM_TTL };
      return m.reply(box('⚠️ CONFIRMATION REQUIRED', [
        `سيتم التعديل في ${hits.length} ملف:`,
        ...hits.slice(0, 8).map((f) => `• ${path.basename(f)}`),
        hits.length > 8 ? `… و ${hits.length - 8} آخرين` : '',
        '',
        `للتنفيذ خلال 60 ثانية: ${usedPrefix}تأكيد_رابط`
      ].filter((l) => l !== undefined)));
    }

    // ═══ .تأكيد_رابط ═══
    if (cmd === 'تأكيد_رابط') {
      const p = global.saadLinkPending[sender];
      if (!p || Date.now() > p.expires) {
        delete global.saadLinkPending[sender];
        return m.reply(box('⌛ NO PENDING ACTION', ['لا يوجد طلب استبدال فعّال أو انتهت مهلته.']));
      }
      delete global.saadLinkPending[sender];

      const stamp = Date.now();
      fs.mkdirSync(BACKUP_DIR, { recursive: true });
      let done = 0;
      for (const f of p.files) {
        try {
          const src = fs.readFileSync(f, 'utf8');
          fs.writeFileSync(path.join(BACKUP_DIR, `${stamp}_${path.basename(f)}.bak`), src);
          fs.writeFileSync(f, src.split(p.oldUrl).join(p.newUrl));
          done++;
        } catch (e) {
          console.error('[SAAD BOT][links] replace failed:', f, e.message);
        }
      }
      return m.reply(box('✅ REPLACE COMPLETE', [
        `تم تعديل ${done}/${p.files.length} ملف`,
        'نسخ احتياطية: temp/link-backups/',
        'الإضافات تُعاد تحميلها تلقائيًا عند تعديل الملف.'
      ]));
    }
  } catch (err) {
    console.error('[SAAD BOT][saadlinks]', err);
    await m.reply(box('❌ SYSTEM ERROR', [String(err?.message || err).slice(0, 150)]));
  }
};

handler.help = ['روابط', 'فحص_روابط', 'ضبط_رابط', 'استبدال_رابط'];
handler.tags = ['owner'];
handler.command = /^(روابط|saadlinks|فحص_روابط|ضبط_رابط|استبدال_رابط|تأكيد_رابط)$/i;

export default handler;
