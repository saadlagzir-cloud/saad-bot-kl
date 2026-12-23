// ╭━━〔 𝐒𝐀𝐀𝐃 𝐁𝐎𝐓 〕━━╮
// │ PLUGIN : STICKER PACK FROM PINTEREST
// ╰━━━━━━━━━━━━━━━━━━╯
// المسار: plugins/index/sticker/حزمة.js   (أو أي اسم، المهم أن يكون فريدًا)
// الأمر: .حزمه <الاسم>   مثال: .حزمه لوفي
//
// المكتبات: axios + jszip (موجودتان) + ffmpeg في النظام (بدل sharp الذي لا يعمل على Termux)
// تحذير: حزم الملصقات تُرسل عبر stickerPackMessage وهي غير رسمية في Baileys،
//        وتعمل فقط إذا كان إصدار Baileys عندك يدعمها (تفحصه الإضافة قبل البدء).

import axios from 'axios';
import crypto from 'crypto';
import https from 'https';
import JSZip from 'jszip';
import { spawn } from 'child_process';

const baileysLib = await import('@whiskeysockets/baileys').catch(() => ({}));
const proto = baileysLib.proto || baileysLib.default?.proto;

const FFMPEG = process.env.FFMPEG_PATH || 'ffmpeg';
const MAX_STICKERS = 30;
const MIN_STICKERS = 3;
const MAX_STICKER_BYTES = 100 * 1024; // حد واتساب للملصق الثابت
const DOWNLOAD_CONCURRENCY = 4;
// شكل الملصق: 'crop' = مربع كامل (قص من المنتصف) | 'contain' = الصورة كاملة مع خلفية شفافة
const STICKER_FIT = 'crop';

/* ========= إعدادات Pinterest ========= */
const base = 'https://www.pinterest.com';
const search = '/resource/BaseSearchResource/get/';

const headers = {
  accept: 'application/json, text/javascript, */*, q=0.01',
  referer: 'https://www.pinterest.com/',
  'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/114.0.0.0 Safari/537.36',
  'x-app-version': 'a9522f',
  'x-pinterest-appstate': 'active',
  'x-pinterest-pws-handler': 'www/[username]/[slug].js',
  'x-requested-with': 'XMLHttpRequest'
};

// 🚫 قائمة حظر المصطلحات غير الأخلاقية (+18) — تطابق الكلمة كاملة حتى لا تُحظر كلمات مثل class
const bannedWords = [
  'nsfw', 'hentai', 'ecchi', 'naked', 'sex', 'porn', '+18', '18+', 'عاري', 'جنس', '', 'مؤخرة', 'ثدي',
  'ass', 'pussy', 'boobs', 'rule34', 'undress', 'erotic', 'بورن', 'اباحي', 'إباحي', 'نيك', 'قذف', 'شذوذ', 'لواط',
  'mia khalifa', 'mia kalifa', 'مايا خليفة', 'مايا خليفه',
  'lana rhoades', 'لانا رودز',
  'riley reid', 'رايلي ريد',
  'angela white', 'أنجيلا وايت',
  'eva elfie', 'إيفا إلفي',
  'lisa ann', 'ليسا آن',
  'mia malkova', 'ميا مالكوفا',
  'dani daniels', 'داني دانيلز',
  'leah gotti', 'ليه غوتي',
  'sunny leone', 'ساني ليون'
];

const normalizeText = (s) =>
  String(s)
    .toLowerCase()
    .replace(/[\u064B-\u0652\u0640]/g, '')   // تشكيل وتطويل
    .replace(/[أإآ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/\s+/g, ' ')
    .trim();

const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const bannedMatchers = [...new Set(bannedWords.map(normalizeText))].map((w) => {
  if (/[+]/.test(w)) return (t) => t.includes(w);
  if (/[\u0600-\u06FF]/.test(w)) {
    const re = new RegExp(`(?<![\\u0600-\\u06FF])${escapeRe(w)}(?![\\u0600-\\u06FF])`);
    return (t) => re.test(t);
  }
  const re = new RegExp(`\\b${escapeRe(w)}\\b`);
  return (t) => re.test(t);
});
const isBannedQuery = (text) => {
  const t = normalizeText(text);
  return bannedMatchers.some((fn) => fn(t));
};

async function getCookies() {
  try {
    const response = await axios.get(base, { timeout: 15000 });
    const setHeaders = response.headers['set-cookie'];
    if (setHeaders) return setHeaders.map((v) => v.split(';')[0]).join('; ');
    return null;
  } catch {
    return null;
  }
}

async function searchPinterest(query) {
  try {
    const cookies = await getCookies();
    if (!cookies) return { status: false, message: 'فشل جلب الكوكيز.' };

    const params = {
      source_url: `/search/pins/?q=${query}`,
      data: JSON.stringify({
        options: { isPrefetch: false, query, scope: 'pins', bookmarks: [''], page_size: 30 },
        context: {}
      }),
      _: Date.now()
    };

    const { data } = await axios.get(`${base}${search}`, {
      headers: { ...headers, cookie: cookies },
      params,
      timeout: 20000
    });

    const results = (data?.resource_response?.data?.results || []).filter((v) => v.images?.orig);
    if (!results.length) return { status: false, message: 'لم يتم العثور على نتائج.' };

    return { status: true, pins: results.map((v) => ({ id: v.id, image: v.images.orig.url })) };
  } catch (e) {
    console.error('[Pinterest Error]', e.message);
    return { status: false, message: 'حدث خطأ في البحث.' };
  }
}

/* ========= تحويل الصور عبر ffmpeg (بديل sharp: يعمل على Termux/Android) ========= */
function ffmpegConvert(buffer, outArgs) {
  return new Promise((resolve, reject) => {
    const p = spawn(FFMPEG, ['-hide_banner', '-loglevel', 'error', '-i', 'pipe:0', ...outArgs, 'pipe:1'], { stdio: ['pipe', 'pipe', 'pipe'] });
    const out = [];
    let err = '';
    const timer = setTimeout(() => { p.kill('SIGKILL'); reject(new Error('FFMPEG TIMEOUT')); }, 60000);
    p.stdout.on('data', (d) => out.push(d));
    p.stderr.on('data', (d) => { err = (err + d).slice(-1500); });
    p.stdin.on('error', () => {});
    p.on('error', (e) => {
      clearTimeout(timer);
      reject(new Error(e.code === 'ENOENT' ? 'ffmpeg غير مثبت: pkg install ffmpeg' : e.message));
    });
    p.on('close', (code) => {
      clearTimeout(timer);
      const res = Buffer.concat(out);
      if (code === 0 && res.length) return resolve(res);
      if (/CANNOT LINK EXECUTABLE|not found: needed by/i.test(err)) {
        return reject(new Error('ffmpeg معطوب في Termux: pkg upgrade -y && pkg install -y libplacebo'));
      }
      reject(new Error('ffmpeg: ' + err.trim().slice(-200)));
    });
    p.stdin.end(buffer);
  });
}

async function makeStickerWebp(buffer) {
  const vf = STICKER_FIT === 'contain'
    ? 'scale=512:512:force_original_aspect_ratio=decrease,format=rgba,pad=512:512:(ow-iw)/2:(oh-ih)/2:color=0x00000000'
    : 'scale=512:512:force_original_aspect_ratio=increase,crop=512:512,format=rgba';
  let last;
  for (const q of [75, 60, 45, 30, 20]) { // يخفض الجودة حتى يصير الحجم ≤ 100KB
    last = await ffmpegConvert(buffer, ['-frames:v', '1', '-vf', vf, '-c:v', 'libwebp', '-lossless', '0', '-q:v', String(q), '-f', 'webp']);
    if (last.length <= MAX_STICKER_BYTES) return last;
  }
  return last;
}

async function makeTrayWebp(buffer) {
  return await ffmpegConvert(buffer, [
    '-frames:v', '1',
    '-vf', 'scale=252:252:force_original_aspect_ratio=increase,crop=252:252',
    '-c:v', 'libwebp', '-lossless', '0', '-q:v', '80', '-f', 'webp'
  ]);
}

async function makeThumbnailJpeg(buffer) {
  return await ffmpegConvert(buffer, [
    '-frames:v', '1',
    '-vf', 'scale=252:252:force_original_aspect_ratio=increase,crop=252:252,format=yuvj420p',
    '-c:v', 'mjpeg', '-q:v', '3', '-f', 'image2pipe'
  ]);
}

/* ========= رفع الحزمة للسيرفر ========= */
function sha256(buffer) {
  return crypto.createHash('sha256').update(buffer).digest();
}

function toB64Url(buffer) {
  return Buffer.from(buffer).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

async function uploadToServer(conn, buffer, { hkdf, mediaPath, mediaKey = crypto.randomBytes(32) }) {
  const expanded = Buffer.from(crypto.hkdfSync('sha256', mediaKey, Buffer.alloc(32), Buffer.from(hkdf), 112));

  const iv = expanded.subarray(0, 16);
  const cipherKey = expanded.subarray(16, 48);
  const macKey = expanded.subarray(48, 80);

  const cipher = crypto.createCipheriv('aes-256-cbc', cipherKey, iv);
  const encrypted = Buffer.concat([cipher.update(buffer), cipher.final()]);
  const mac = crypto.createHmac('sha256', macKey).update(iv).update(encrypted).digest().subarray(0, 10);

  const encBuffer = Buffer.concat([encrypted, mac]);
  const fileEncSha256 = sha256(encBuffer);

  const iq = await conn.query({
    tag: 'iq',
    attrs: {
      id: conn.generateMessageTag?.() ?? Date.now().toString(),
      to: 's.whatsapp.net',
      type: 'set',
      xmlns: 'w:m'
    },
    content: [{ tag: 'media_conn', attrs: {} }]
  });

  const mediaConn = iq.content?.find((v) => v.tag === 'media_conn');
  if (!mediaConn) throw new Error('media_conn غير موجود في رد السيرفر');

  const auth = mediaConn.attrs?.auth;
  const hosts = (mediaConn.content || []).filter((v) => v.tag === 'host').map((v) => v.attrs?.hostname).filter(Boolean);
  if (!hosts.length) throw new Error('لا توجد سيرفرات رفع متاحة');

  const token = encodeURIComponent(fileEncSha256.toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, ''));

  let lastErr;
  for (const host of hosts) {
    try {
      const json = await new Promise((resolve, reject) => {
        const url = new URL(`https://${host}${mediaPath}/${token}?auth=${encodeURIComponent(auth)}&token=${token}`);
        const req = https.request({
          hostname: url.hostname,
          port: 443,
          path: url.pathname + url.search,
          method: 'POST',
          timeout: 60000,
          headers: {
            Origin: 'https://web.whatsapp.com',
            Referer: 'https://web.whatsapp.com/',
            'Content-Type': 'application/octet-stream',
            'Content-Length': encBuffer.length
          }
        }, (res) => {
          let body = '';
          res.on('data', (c) => (body += c));
          res.on('end', () => {
            if (res.statusCode < 200 || res.statusCode >= 300) return reject(new Error('Upload failed HTTP ' + res.statusCode));
            try { resolve(JSON.parse(body)); } catch (e) { reject(e); }
          });
        });
        req.on('timeout', () => req.destroy(new Error('Upload timeout')));
        req.on('error', reject);
        req.write(encBuffer);
        req.end();
      });

      const directPath = json.direct_path ?? json.directPath ?? json.url ?? json.path;
      if (directPath) return { mediaKey, fileLength: buffer.length, fileSha256: sha256(buffer), fileEncSha256, directPath, ...json };
    } catch (e) {
      lastErr = e;
    }
  }
  throw new Error('جميع محاولات الرفع للسيرفر فشلت' + (lastErr ? ` (${lastErr.message})` : ''));
}

/* ========= أدوات ========= */
// يشغّل المهام بحد أقصى متزامن (يخفف الضغط على الهاتف) ويحافظ على الترتيب
async function mapLimit(items, limit, fn) {
  const results = new Array(items.length);
  let next = 0;
  const workers = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (next < items.length) {
      const i = next++;
      results[i] = await fn(items[i], i).catch(() => null);
    }
  });
  await Promise.all(workers);
  return results;
}

/* ========= الأمر الرئيسي ========= */
const handler = async (m, { conn, text, usedPrefix, command }) => {
  if (!text) {
    return m.reply(`╭━━〔 𝐒𝐀𝐀𝐃 𝐁𝐎𝐓 〕━━╮\n│ مثال: *${usedPrefix + command} لوفي*\n╰━━━━━━━━━━━━━━━━━━╯`);
  }

  // 🛡️ فحص النص لمنع المحتوى غير اللائق
  if (isBannedQuery(text)) {
    await m.react('❌');
    return m.reply('⚠️ *ممنوع استعمال هذه الكلمات!* \nيرجى البحث عن محتوى محترم ومناسب للجميع.');
  }

  // قبل أي عمل ثقيل: هل إصدار Baileys يدعم حزم الملصقات؟ (بدونه تُرسل رسالة فارغة بصمت)
  if (!proto?.Message?.StickerPackMessage) {
    return m.reply(
      '❌ إصدار Baileys عندك لا يدعم `stickerPackMessage`،\n' +
      'لذلك لا يمكن إرسال حزم الملصقات منه (كانت تُرسل رسالة فارغة).'
    );
  }

  try {
    await m.react('⏳');

    const result = await searchPinterest(text);
    if (!result.status) return m.reply(`[❌] ${result.message}`);

    const pins = result.pins.slice(0, MAX_STICKERS + 6); // نجلب أكثر قليلًا لتعويض الفاشل

    // تنزيل الصور وتحويلها لملصقات (بتزامن محدود)
    const converted = await mapLimit(pins, DOWNLOAD_CONCURRENCY, async (pin) => {
      const res = await axios.get(pin.image, {
        responseType: 'arraybuffer',
        timeout: 15000,
        maxContentLength: 8 * 1024 * 1024,
        headers: { 'user-agent': headers['user-agent'] }
      });
      return await makeStickerWebp(Buffer.from(res.data));
    });

    const zip = new JSZip();
    const stickersMetadata = [];
    const seen = new Set();
    for (const stickerBuffer of converted) {
      if (!stickerBuffer || stickersMetadata.length >= MAX_STICKERS) continue;
      const fileName = `${toB64Url(sha256(stickerBuffer))}.webp`;
      if (seen.has(fileName)) continue; // صورة مكررة
      seen.add(fileName);
      zip.file(fileName, stickerBuffer);
      stickersMetadata.push({
        fileName,
        isAnimated: false,
        emojis: ['✨'],
        accessibilityLabel: '',
        isLottie: false,
        mimetype: 'image/webp'
      });
    }

    if (stickersMetadata.length < MIN_STICKERS) {
      await m.react('❌');
      return m.reply(`❌ لم أستطع تجهيز ${MIN_STICKERS} ملصقات على الأقل (نجح ${stickersMetadata.length}). جرّب كلمة بحث أخرى.`);
    }

    // أيقونة الغلاف من أول ملصق
    const firstStickerBuffer = await zip.file(stickersMetadata[0].fileName).async('nodebuffer');
    const trayBuffer = await makeTrayWebp(firstStickerBuffer);
    const trayIconFileName = 'tray_icon.webp';
    zip.file(trayIconFileName, trayBuffer);

    const archive = await zip.generateAsync({ type: 'nodebuffer', compression: 'STORE' });

    const packUpload = await uploadToServer(conn, archive, {
      hkdf: 'WhatsApp Sticker Pack Keys',
      mediaPath: '/mms/sticker-pack'
    });

    const thumbnailBuffer = await makeThumbnailJpeg(trayBuffer);
    const thumbUpload = await uploadToServer(conn, thumbnailBuffer, {
      hkdf: 'WhatsApp Sticker Pack Thumbnail Keys',
      mediaPath: '/mms/thumbnail-sticker-pack',
      mediaKey: packUpload.mediaKey
    });

    await conn.relayMessage(
      m.chat,
      {
        messageContextInfo: { messageSecret: crypto.randomBytes(32) },
        stickerPackMessage: {
          stickerPackId: 'Pack_' + crypto.randomBytes(8).toString('hex'),
          name: '𝑺𝑨𝑨𝑫 𝑩𝑶𝑻 🖤',
          publisher: global.author || '𝐒𝐀𝐀𝐃 𝐁𝐎𝐓',
          packDescription: `مجموعة ملصقات مكونة من ${stickersMetadata.length}`,

          stickers: stickersMetadata,
          fileLength: packUpload.fileLength,
          fileSha256: packUpload.fileSha256,
          fileEncSha256: packUpload.fileEncSha256,
          mediaKey: packUpload.mediaKey,
          directPath: packUpload.directPath,
          mediaKeyTimestamp: Math.floor(Date.now() / 1000),
          stickerPackSize: packUpload.fileLength,
          stickerPackOrigin: 2,
          trayIconFileName,
          thumbnailDirectPath: thumbUpload.directPath,
          thumbnailSha256: thumbUpload.fileSha256,
          thumbnailEncSha256: thumbUpload.fileEncSha256,
          thumbnailHeight: 252,
          thumbnailWidth: 252,
          imageDataHash: thumbUpload.fileSha256.toString('base64')
        }
      },
      { quoted: m }
    );

    await m.react('✅');
  } catch (e) {
    console.error('[SAAD STICKER PACK]', e);
    await m.react('❌');
    m.reply(`❌ فشل إرسال الحزمة: ${e.message}`);
  }
};

handler.help = ['حزمه <الاسم>'];
handler.tags = ['sticker'];
handler.command = /^(حزمه|حزمة)$/i;

export default handler;
