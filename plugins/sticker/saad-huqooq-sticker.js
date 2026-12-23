// 𝐒𝐀𝐀𝐃 𝐁𝐎𝐓 — Sticker Rights
// المسار المتوقع: plugins/sticker/حقوق.js

import { addExif } from '../../src/lib/sticker.js';

const handler = async (m, { conn, text }) => {
  const react = async (emoji) => {
    try {
      await conn.sendMessage(m.chat, {
        react: { text: emoji, key: m.key }
      });
    } catch {}
  };

  if (!m.quoted) {
    await react('❌');
    return m.reply(
      '❌ *يجب الرد على الاستيكر أولًا*\n\n' +
      '📌 *مثال:*\n' +
      'رد على الاستيكر واكتب:\n' +
      '`.حقوق 𝐒𝐀𝐀𝐃 𝐁𝐎𝐓|𝐒𝐀𝐀𝐃`'
    );
  }

  let [packname, ...authorParts] = String(text || '').split('|');
  let author = authorParts.join('|');

  if (!text?.trim()) {
    packname = global.packname || '𝐒𝐀𝐀𝐃 𝐁𝐎𝐓';
    author = global.author || '𝐒𝐀𝐀𝐃 𝐁𝐎𝐓';
  }

  packname = String(packname || '').trim();
  author = String(author || '').trim();

  try {
    const mime = String(
      m.quoted.mimetype ||
      m.quoted.msg?.mimetype ||
      ''
    ).toLowerCase();

    const isSticker =
      m.quoted.mtype === 'stickerMessage' ||
      mime === 'image/webp' ||
      mime.includes('webp');

    if (!isSticker) {
      await react('❌');
      return m.reply('❌ يجب أن ترد على ستيكر بصيغة WebP.');
    }

    const input = await m.quoted.download();
    if (!input?.length) throw new Error('تعذر تحميل الاستيكر.');

    const output = await addExif(input, packname, author);
    if (!output?.length) throw new Error('تعذر إضافة الحقوق إلى الاستيكر.');

    await conn.sendMessage(
      m.chat,
      { sticker: output },
      { quoted: m }
    );

    await react('✅');
    return m.reply(
      `✅ *تم تعديل حقوق الاستيكر*\n\n` +
      `📦 *الحزمة:* ${packname}\n` +
      `👤 *المؤلف:* ${author}`
    );
  } catch (error) {
    console.error('[SAAD BOT][حقوق]', error);
    await react('❌');
    return m.reply(`❌ فشل تعديل الحقوق:\n${error.message || error}`);
  }
};

handler.help = ['حقوق <packname>|<author>'];
handler.tags = ['sticker'];
handler.command = /^(حقوق|wm)$/i;

export default handler;
