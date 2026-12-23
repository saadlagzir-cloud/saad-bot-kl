// 𝐒𝐀𝐀𝐃 𝐁𝐎𝐓 — Card Engine (قالب البطاقات)
// ES Module / Baileys
// المسار: plugins/index/main/saadcard.js
// الأمر: .saadcard | .بطاقة-سعد
//
// هذا الملف يسجّل دالة عامة: global.saadSendCard
// أي إضافة تستدعيها لإرسال نفس البطاقة (الشعار الدائري + العنوان + View details):
//
//   await global.saadSendCard(conn, m, {
//     title:  '𝐒𝐀𝐀𝐃 𝐁𝐎𝐓 🌺',          // اختياري
//     body:   'النص الذي يظهر في البطاقة',
//     footer: '𝐒𝐀𝐀𝐃 𝐁𝐎𝐓',            // اختياري
//     buttons: [                      // اختياري (بدونها يظهر شكل View details)
//       { text: 'القناة', url: global.saadChannelUrl },
//       { text: 'نسخ',    copy: 'نص للنسخ' },
//       { text: 'الأوامر', id: '.menu' }   // زر سريع: يرسل .menu عند الضغط
//     ]
//   })
//
// إذا رفض Baileys البطاقة، ترسل الدالة النص عاديًا ولا يتعطل الأمر.

const BOT_NAME = '𝐒𝐀𝐀𝐃 𝐁𝐎𝐓';
const PHRASE = '𝐒𝐀𝐀𝐃 𝐁𝐎𝐓 - 𝐒𝐄𝐑𝐕𝐄𝐑 𝐒𝐓𝐀𝐓𝐔𝐒';

const toNativeButtons = (buttons) =>
  buttons.map((b) => {
    if (b.url) {
      return { name: 'cta_url', buttonParamsJson: JSON.stringify({ display_text: b.text, url: b.url, merchant_url: b.url }) };
    }
    if (b.copy) {
      return { name: 'cta_copy', buttonParamsJson: JSON.stringify({ display_text: b.text, copy_code: b.copy }) };
    }
    return { name: 'quick_reply', buttonParamsJson: JSON.stringify({ display_text: b.text, id: b.id || b.text }) };
  });

export const sendSaadCard = async (conn, m, { title = `${BOT_NAME} 🌺`, body = '', footer = BOT_NAME, buttons = null, fallback } = {}) => {
  const messageId = typeof conn.generateMessageIDV2 === 'function'
    ? conn.generateMessageIDV2(m.chat)
    : `SAAD-${Date.now().toString(36).toUpperCase()}`;

  const nativeButtons = Array.isArray(buttons) && buttons.length
    ? toNativeButtons(buttons)
    : [{ name: 'inapp_signup', buttonParamsJson: JSON.stringify({ source: 'saad-bot' }) }];

  try {
    await conn.relayMessage(
      m.chat,
      {
        interactiveMessage: {
          header: { title },
          body: { text: body },
          footer: { text: footer },
          nativeFlowMessage: { buttons: nativeButtons, messageParamsJson: '' },
          contextInfo: { mentionedJid: [] }
        }
      },
      { messageId }
    );
    return true;
  } catch (error) {
    console.error('[SAAD CARD]', error);
    await conn.sendMessage(m.chat, { text: fallback ?? `${title}\n\n${body}` }, { quoted: m });
    return false;
  }
};

// تسجيل الدالة للإضافات الأخرى (تُحدَّث تلقائيًا عند إعادة تحميل الملف)
global.saadSendCard = sendSaadCard;

const handler = async (m, { conn }) => {
  await sendSaadCard(conn, m, { body: PHRASE, fallback: PHRASE });
};

handler.help = ['test', 'تست'];
handler.tags = ['tools', 'main'];
handler.command = /^(saadcard|تست)$/i;
handler.group = false;
handler.limit = false;

export default handler;
