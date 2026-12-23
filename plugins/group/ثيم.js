// ╭━━〔 𝐒𝐀𝐀𝐃 𝐁𝐎𝐓 〕━━╮
// │ PLUGIN : GROUP CHAT THEME (COLOR / IMAGE)
// ╰━━━━━━━━━━━━━━━━━━╯
// المسار: plugins/index/group/grouptheme.js
// الأمر: .ثيم | .theme   (للقروبات)
//
//   .ثيم وردي            ← لون جاهز: وردي ازرق بنفسجي اسود اخضر احمر اصفر برتقالي ابيض
//   .ثيم #ff69b4         ← أي لون
//   .ثيم (رد على صورة)   ← خلفية من صورة   |   .ثيم https://رابط_صورة
//   .ثيم مسح             ← الثيم الافتراضي
//
// لا يتطلب أن تكون أدمن ولا أن يكون البوت أدمن (لا يوجد handler.admin/botAdmin).
// المكتبات: لا شيء إضافي (يستخدم Baileys الموجود + node-fetch). كاتب protobuf مدمج بدل protobufjs.
//
// تحذير: يعتمد على رسالة داخلية غير موثّقة في واتساب (chat_theme) ويرسلها عبر sendNode،
//        فقد تتوقف بعد تحديث، وفيه خطر على الرقم. فيه مهلة 30 ثانية لكل قروب لمنع الإغراق.
//        هل يقبل واتساب تغيير الثيم من غير الأدمن يعتمد على سيرفراتهم/إعدادات القروب (لا أستطيع ضمانه).

import fs from 'fs/promises';
import path from 'path';
import crypto from 'crypto';
import fetch from 'node-fetch';

const bl = await import('@whiskeysockets/baileys').catch(() => import('baileys')).catch(() => ({}));
const baileys = { ...(bl.default || {}), ...bl };
const proto = baileys.proto || baileys.WAProto;

const BOT_NAME = '𝐒𝐀𝐀𝐃 𝐁𝐎𝐓';
const TEMP = path.join(process.cwd(), 'temp');
const COOLDOWN_MS = 30 * 1000;
const MAX_IMAGE_BYTES = 8 * 1024 * 1024;
const cooldown = new Map();

const COLOR_PRESETS = {
  وردي: 'ff69b4', ازرق: '1e90ff', بنفسجي: '9b59b6', اسود: '121212', اخضر: '2ecc71',
  احمر: 'e74c3c', اصفر: 'f1c40f', برتقالي: 'e67e22', ابيض: 'f5f6fa'
};

const box = (title, lines = []) =>
  `╭━━〔 ${BOT_NAME} 〕━━╮\n│ ${title}\n${lines.length ? '│\n' + lines.map((l) => '│ ' + l).join('\n') + '\n' : ''}╰━━━━━━━━━━━━━━━━━━╯`;

class UserError extends Error { constructor(m) { super(m); this.expose = true; } }

// ───────── كاتب protobuf مصغّر (بدون protobufjs) ─────────
const varint = (n) => {
  let v = BigInt(n);
  const out = [];
  while (v > 0x7fn) { out.push(Number(v & 0x7fn) | 0x80); v >>= 7n; }
  out.push(Number(v));
  return Buffer.from(out);
};
const tag = (field, wire) => varint((field << 3) | wire);
const fVar = (field, n) => Buffer.concat([tag(field, 0), varint(n)]);
const fLen = (field, buf) => Buffer.concat([tag(field, 2), varint(buf.length), Buffer.from(buf)]);
const fFix32 = (field, n) => { const b = Buffer.alloc(4); b.writeUInt32LE(n >>> 0); return Buffer.concat([tag(field, 5), b]); };
const fFloat = (field, x) => { const b = Buffer.alloc(4); b.writeFloatLE(x); return Buffer.concat([tag(field, 5), b]); };

// ChatThemeSetting: 1=settingTimestampMs 2=clearTheme 11=solidColor 13=customImage
export const encodeChatThemePayload = (t) => {
  const parts = [fVar(1, t.settingTimestampMs || Date.now())];
  if (t.clearTheme) {
    parts.push(fVar(2, 1));
  } else if (t.solidColor) {
    const { backgroundLightArgb, backgroundDarkArgb, isDoodleEnabled = true } = t.solidColor;
    parts.push(fLen(11, Buffer.concat([fFix32(1, backgroundLightArgb), fFix32(2, backgroundDarkArgb), fVar(3, isDoodleEnabled ? 1 : 0)])));
  } else if (t.customImage) {
    const { directPath, mediaKey, fileEncSha256, fileSha256, dimLevel = 0 } = t.customImage;
    parts.push(fLen(13, Buffer.concat([
      fLen(1, Buffer.from(directPath)), fLen(2, mediaKey), fLen(3, fileEncSha256), fLen(4, fileSha256), fFloat(5, dimLevel)
    ])));
  }
  return Buffer.concat(parts);
};

// الرسالة الخارجية: field12 { field2 = 34, field30 = ChatThemeSetting }
export const wrapThemeMessage = (themeBytes) => fLen(12, Buffer.concat([fVar(2, 34), fLen(30, themeBytes)]));

const encodeTheme = (t) => {
  const CTS = proto?.Message?.ChatThemeSetting;
  if (CTS?.encode) {
    try { return Buffer.from(CTS.encode(CTS.create(t)).finish()); } catch { /* نرجع للكاتب المدمج */ }
  }
  return encodeChatThemePayload(t);
};

// ───────── قراءة الصورة (نفس منطق كودك الأصلي) ─────────
const findImageMedia = (obj, depth = 0, hintType = '') => {
  if (!obj || typeof obj !== 'object' || depth > 7) return null;
  if (obj.imageMessage) return findImageMedia(obj.imageMessage, depth + 1, 'image');
  if (obj.documentMessage && /^image\//i.test(obj.documentMessage.mimetype || '')) return findImageMedia(obj.documentMessage, depth + 1, 'document');
  for (const k of ['viewOnceMessage', 'viewOnceMessageV2', 'viewOnceMessageV2Extension', 'ephemeralMessage', 'editedMessage']) {
    if (obj[k]?.message) return findImageMedia(obj[k].message, depth + 1, hintType);
  }
  if (obj.documentWithCaptionMessage?.message) return findImageMedia(obj.documentWithCaptionMessage.message, depth + 1, 'document');
  if (obj.msg && typeof obj.msg === 'object') {
    const mtype = String(obj.mtype || '');
    const next = /image/i.test(mtype) ? 'image' : /document/i.test(mtype) ? 'document' : hintType;
    const f = findImageMedia(obj.msg, depth + 1, next);
    if (f) return f;
  }
  if (obj.message && typeof obj.message === 'object') { const f = findImageMedia(obj.message, depth + 1, hintType); if (f) return f; }
  if (obj.fakeObj?.message && typeof obj.fakeObj.message === 'object') { const f = findImageMedia(obj.fakeObj.message, depth + 1, hintType); if (f) return f; }
  if (obj.mediaKey && (obj.directPath || obj.url)) {
    const mime = String(obj.mimetype || '');
    if (hintType === 'image' || /^image\//i.test(mime)) {
      return { media: obj, dlType: hintType || (mime && !/^image\/(jpeg|jpg|png|webp)$/i.test(mime) ? 'document' : 'image') };
    }
  }
  return null;
};

const extractMediaTarget = (m) => {
  if (m.quoted) { const f = findImageMedia(m.quoted); if (f) return { holder: m.quoted, ...f }; }
  const s = findImageMedia(m);
  return s ? { holder: m, ...s } : null;
};

const getMediaBuffer = async (conn, target) => {
  const { holder, media, dlType } = target;
  if (typeof holder?.download === 'function') {
    const buf = await holder.download().catch(() => null);
    if (Buffer.isBuffer(buf) && buf.length) return buf;
  }
  if (typeof conn?.downloadM === 'function' && holder) {
    const buf = await conn.downloadM(holder).catch(() => null);
    if (Buffer.isBuffer(buf) && buf.length) return buf;
  }
  const stream = await baileys.downloadContentFromMessage(media, dlType);
  const chunks = [];
  for await (const c of stream) chunks.push(c);
  return Buffer.concat(chunks);
};

const isPrivateHost = (h) =>
  /^(localhost|.*\.local|.*\.internal)$/i.test(h) || /^(\[?::1|0\.|10\.|127\.|169\.254\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(h);

const fetchUrlBuffer = async (raw) => {
  const u = new URL(raw);
  if (!/^https?:$/.test(u.protocol) || isPrivateHost(u.hostname)) throw new UserError('رابط غير مسموح');
  const res = await fetch(raw, { timeout: 20000, size: MAX_IMAGE_BYTES });
  if (!res.ok) throw new UserError(`خطأ ${res.status} من الرابط`);
  if (!/^image\//i.test(res.headers.get('content-type') || '')) throw new UserError('الرابط مو صورة');
  return Buffer.from(await res.arrayBuffer());
};

// ───────── تشفير ورفع الخلفية ─────────
const encryptChatWallpaper = (imgBuf) => {
  const mediaKey = crypto.randomBytes(32);
  const expanded = Buffer.from(crypto.hkdfSync('sha256', mediaKey, Buffer.alloc(32), Buffer.from('WhatsApp Chat Wallpaper Keys'), 112));
  const iv = expanded.subarray(0, 16);
  const cipher = crypto.createCipheriv('aes-256-cbc', expanded.subarray(16, 48), iv);
  const enc = Buffer.concat([cipher.update(imgBuf), cipher.final()]);
  const mac = crypto.createHmac('sha256', expanded.subarray(48, 80)).update(Buffer.concat([iv, enc])).digest().subarray(0, 10);
  const encFile = Buffer.concat([enc, mac]);
  return {
    encFile, mediaKey,
    fileSha256: crypto.createHash('sha256').update(imgBuf).digest(),
    fileEncSha256: crypto.createHash('sha256').update(encFile).digest()
  };
};

const uploadDirectWallpaperMms = async (conn, encFile, fileEncSha256) => {
  const mediaConn = (await conn.refreshMediaConn?.(false).catch(() => null)) || (await conn.refreshMediaConn?.(true).catch(() => null));
  const auth = mediaConn?.auth;
  const hosts = mediaConn?.hosts?.length ? mediaConn.hosts : [{ hostname: 'mmg.whatsapp.net' }];
  if (!auth) return null;
  const token = fileEncSha256.toString('base64url');
  for (const h of hosts) {
    const host = h.hostname || h;
    const url = `https://${host}/mms/chat-wallpaper-image/${encodeURIComponent(token)}?auth=${encodeURIComponent(auth)}&token=${encodeURIComponent(token)}`;
    try {
      const res = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/octet-stream', Origin: 'https://web.whatsapp.com' }, body: encFile, timeout: 60000 });
      if (!res.ok) continue;
      const json = await res.json().catch(() => null);
      const directPath = json?.direct_path || json?.directPath;
      if (directPath) return directPath;
    } catch { /* المضيف التالي */ }
  }
  return null;
};

const uploadWallpaper = async (conn, imgBuf) => {
  const { encFile, mediaKey, fileSha256, fileEncSha256 } = encryptChatWallpaper(imgBuf);
  const direct = await uploadDirectWallpaperMms(conn, encFile, fileEncSha256);
  if (direct) return { directPath: direct, mediaKey, fileEncSha256, fileSha256 };

  await fs.mkdir(TEMP, { recursive: true });
  const tmp = path.join(TEMP, `wp_${Date.now()}_${crypto.randomBytes(4).toString('hex')}.enc`);
  try {
    await fs.writeFile(tmp, encFile);
    const up = await conn.waUploadToServer(tmp, { fileEncSha256B64: fileEncSha256.toString('base64'), mediaType: 'image' });
    if (!up?.directPath) throw new UserError('السيرفر ما رجع مسار الرفع');
    return { directPath: up.directPath, mediaKey, fileEncSha256, fileSha256 };
  } finally {
    await fs.rm(tmp, { force: true }).catch(() => {});
  }
};

// ───────── فحص مسبق: هل يدعم Baileys عندك هذه الدوال؟ ─────────
const missingApis = (conn) => {
  const need = {
    'conn.signalRepository.encryptGroupMessage': typeof conn.signalRepository?.encryptGroupMessage,
    'conn.sendNode': typeof conn.sendNode,
    'writeRandomPadMax16': typeof baileys.writeRandomPadMax16,
    'generateMessageIDV2': typeof baileys.generateMessageIDV2
  };
  return Object.entries(need).filter(([, t]) => t !== 'function').map(([k]) => k);
};

const handler = async (m, { conn, text, usedPrefix, command }) => {
  try {
    if (!m.chat.endsWith('@g.us')) throw new UserError('هذا الأمر للقروبات فقط');

    const q = String(text || '').trim();
    const mediaTarget = extractMediaTarget(m);
    const urlMatch = q.match(/^(https?:\/\/\S+)$/i);

    if (!q && !mediaTarget) {
      return m.reply(box('🎨 GROUP THEME', [
        `لون:  ${usedPrefix}${command} #ff69b4`,
        `جاهز: ${usedPrefix}${command} وردي`,
        `الألوان: ${Object.keys(COLOR_PRESETS).join(' ، ')}`,
        'صورة: رد على صورة أو أرسل صورة مع الأمر',
        `مسح:  ${usedPrefix}${command} مسح`
      ]));
    }

    const missing = missingApis(conn);
    if (missing.length) {
      throw new UserError(`إصدار Baileys عندك لا يدعم: ${missing.join(' ، ')}`);
    }

    const left = (cooldown.get(m.chat) || 0) + COOLDOWN_MS - Date.now();
    if (left > 0) throw new UserError(`انتظر ${Math.ceil(left / 1000)} ثانية قبل تغيير الثيم مرة ثانية`);

    const meta = await conn.groupMetadata(m.chat).catch(() => null);
    if (!meta) throw new UserError('ما قدرت أجيب معلومات القروب');

    await conn.sendMessage(m.chat, { react: { text: '⏳', key: m.key } }).catch(() => {});

    const theme = { settingTimestampMs: Date.now() };
    const hexInput = COLOR_PRESETS[q.toLowerCase()] || (/^#?[0-9a-f]{6}$/i.test(q) ? q.replace('#', '') : /^#?[0-9a-f]{3}$/i.test(q) ? q.replace('#', '').split('').map((c) => c + c).join('') : null);
    let label;

    if (/^(مسح|حذف|تصفير|reset)$/i.test(q)) {
      theme.clearTheme = true;
      label = 'الثيم الافتراضي';
    } else if (hexInput) {
      const argb = (0xff000000 | parseInt(hexInput, 16)) >>> 0;
      theme.solidColor = { backgroundLightArgb: argb, backgroundDarkArgb: argb, isDoodleEnabled: true };
      label = `لون #${hexInput.toUpperCase()}`;
    } else if (mediaTarget || urlMatch) {
      const imgBuf = mediaTarget ? await getMediaBuffer(conn, mediaTarget) : await fetchUrlBuffer(urlMatch[1]);
      if (!Buffer.isBuffer(imgBuf) || !imgBuf.length) throw new UserError('الصورة فاضية أو ما تحملت');
      if (imgBuf.length > MAX_IMAGE_BYTES) throw new UserError('الصورة كبيرة (الحد 8MB)');
      const up = await uploadWallpaper(conn, imgBuf);
      theme.customImage = { ...up, dimLevel: 0 };
      label = mediaTarget ? 'خلفية صورة' : 'خلفية من رابط';
    } else {
      throw new UserError('الصيغة غلط: استخدم لونًا مثل #ff69b4 أو اسم لون مثل وردي أو رد على صورة أو اكتب مسح');
    }

    const msgBytes = wrapThemeMessage(encodeTheme(theme));
    const me = conn.authState?.creds?.me || conn.user || {};
    const mode = meta.addressingMode || 'lid';
    const meId = mode === 'lid' && me.lid ? me.lid : me.id;

    const { ciphertext } = await conn.signalRepository.encryptGroupMessage({
      group: m.chat,
      data: baileys.writeRandomPadMax16(msgBytes),
      meId
    });

    await conn.sendNode({
      tag: 'message',
      attrs: { id: baileys.generateMessageIDV2(me.id), to: m.chat, type: 'media', addressing_mode: mode },
      content: [{ tag: 'enc', attrs: { v: '2', type: 'skmsg', mediatype: 'chat_theme' }, content: ciphertext }]
    });

    cooldown.set(m.chat, Date.now());
    await conn.sendMessage(m.chat, { react: { text: '✅', key: m.key } }).catch(() => {});
    await m.reply(box('✅ THEME UPDATED', [`الثيم: ${label}`]));
  } catch (err) {
    if (!err?.expose) console.error('[SAAD THEME]', err);
    await conn.sendMessage(m.chat, { react: { text: '❌', key: m.key } }).catch(() => {});
    await m.reply(box('❌ SYSTEM ERROR', [String(err?.message || err).slice(0, 180)]));
  }
};

handler.help = ['ثيم <لون | رابط | مسح>'];
handler.tags = ['group'];
handler.command = /^(ثيم|theme)$/i;
handler.group = true;
// بدون handler.admin وبدون handler.botAdmin: لا يتطلب أدمن

export default handler;
