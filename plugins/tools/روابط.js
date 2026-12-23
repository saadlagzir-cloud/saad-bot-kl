// ╭━━〔 𝐒𝐀𝐀𝐃 𝐁𝐎𝐓 〕━━╮
// │ PLUGIN : MEDIA → DIRECT LINK
// ╰━━━━━━━━━━━━━━━━━━╯
// المسار: plugins/index/tourl.js
// الأمر: .رابط | .tourl | .url
// لا يحتاج مكتبات إضافية (Node.js 18+ فقط: fetch / FormData / Blob مدمجة)

const MAX_SIZE = 10 * 1024 * 1024; // 10MB

const MIME_EXT = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/gif': 'gif',
  'video/mp4': 'mp4',
  'video/webm': 'webm',
  'audio/mpeg': 'mp3',
  'audio/ogg': 'ogg',
  'audio/mp4': 'm4a',
  'application/pdf': 'pdf'
};

const uploadCatbox = async (buffer, mime, ext) => {
  const form = new FormData();
  form.append('reqtype', 'fileupload');
  form.append('fileToUpload', new Blob([buffer], { type: mime }), `saad.${ext}`);
  const res = await fetch('https://catbox.moe/user/api.php', { method: 'POST', body: form });
  const out = (await res.text()).trim();
  if (!res.ok || !/^https?:\/\//i.test(out)) throw new Error('Catbox: ' + out.slice(0, 100));
  return out;
};

const uploadUguu = async (buffer, mime, ext) => {
  const form = new FormData();
  form.append('files[]', new Blob([buffer], { type: mime }), `saad.${ext}`);
  const res = await fetch('https://uguu.se/upload', { method: 'POST', body: form });
  const json = await res.json();
  const url = json?.files?.[0]?.url;
  if (!url) throw new Error('Uguu: no url returned');
  return url;
};

const handler = async (m, { conn, usedPrefix, command }) => {
  try {
    const q = m.quoted ? m.quoted : m;
    const mime = (q.msg || q).mimetype || q.mediaType || '';

    if (!mime || !/image|video|audio|pdf/i.test(mime)) {
      return m.reply(
`╭━━〔 𝐒𝐀𝐀𝐃 𝐁𝐎𝐓 〕━━╮
│ ⚠️ SYSTEM STATUS: NO MEDIA
│
│ أرسل صورة/فيديو/صوت مع الأمر
│ أو رد على ميديا بالأمر:
│ ${usedPrefix}${command}
╰━━━━━━━━━━━━━━━━━━╯`
      );
    }

    await conn.sendMessage(m.chat, { react: { text: '⏳', key: m.key } });

    const buffer = await q.download();
    if (!buffer || !buffer.length) throw new Error('DOWNLOAD FAILED');
    if (buffer.length > MAX_SIZE) {
      return m.reply(
`╭━━〔 𝐒𝐀𝐀𝐃 𝐁𝐎𝐓 〕━━╮
│ ❌ FILE TOO LARGE
│ الحد الأقصى: 10MB
│ حجم الملف: ${(buffer.length / 1024 / 1024).toFixed(2)}MB
╰━━━━━━━━━━━━━━━━━━╯`
      );
    }

    const cleanMime = mime.split(';')[0].trim();
    const ext = MIME_EXT[cleanMime] || cleanMime.split('/')[1] || 'bin';

    let link;
    let server = 'Catbox';
    try {
      link = await uploadCatbox(buffer, cleanMime, ext);
    } catch (e1) {
      server = 'Uguu';
      link = await uploadUguu(buffer, cleanMime, ext);
    }

    const channel = global.saadChannelUrl && !/ضع رابط/.test(global.saadChannelUrl)
      ? `\n│ 📡 ${global.saadChannelUrl}`
      : '';

    await m.reply(
`╭━━〔 𝐒𝐀𝐀𝐃 𝐁𝐎𝐓 〕━━╮
│ ✅ UPLOAD COMPLETE
│
│ 🔗 ${link}
│
│ 📦 SIZE : ${(buffer.length / 1024).toFixed(1)} KB
│ 🗂 TYPE : ${cleanMime}
│ 🌐 HOST : ${server}${channel}
╰━━━━━━━━━━━━━━━━━━╯
  ⚡ 𝐒𝐀𝐀𝐃 𝐁𝐎𝐓 • 4505cx`
    );
    await conn.sendMessage(m.chat, { react: { text: '✅', key: m.key } });
  } catch (err) {
    console.error('[SAAD BOT][tourl]', err);
    await m.reply(
`╭━━〔 𝐒𝐀𝐀𝐃 𝐁𝐎𝐓 〕━━╮
│ ❌ SYSTEM ERROR
│ ${String(err?.message || err).slice(0, 150)}
╰━━━━━━━━━━━━━━━━━━╯`
    );
  }
  // لا توجد ملفات مؤقتة: الرفع يتم من الذاكرة (Buffer) فلا حاجة لـ finally
};

handler.help = ['tourl', 'رابط'];
handler.tags = ['tools'];
handler.command = /^(tourl|url|رابط)$/i;

export default handler;
