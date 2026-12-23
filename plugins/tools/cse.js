function cloneDeep(obj) {
  if (obj === null || obj === undefined) return obj;
  if (Buffer.isBuffer(obj)) return Buffer.from(obj);
  if (obj instanceof Uint8Array) return new Uint8Array(obj);
  if (typeof obj !== 'object') return obj;
  if (Array.isArray(obj)) return obj.map(cloneDeep);
  const out = {};
  for (const k of Object.keys(obj)) out[k] = cloneDeep(obj[k]);
  return out;
}

function stripQuotes(obj) {
  if (!obj || typeof obj !== 'object') return;
  if (Array.isArray(obj)) { obj.forEach(stripQuotes); return; }
  for (const k of Object.keys(obj)) {
    const v = obj[k];
    if (k === 'contextInfo' && v && typeof v === 'object') {
      delete v.quotedMessage;
      delete v.stanzaId;
      delete v.participant;
      delete v.remoteJid;
      delete v.quotedAd;
      delete v.placeholderKey;
    } else if (v && typeof v === 'object') {
      stripQuotes(v);
    }
  }
}

function unwrap(q) {
  let cur = q;
  const wraps = [
    'viewOnceMessage',
    'viewOnceMessageV2',
    'viewOnceMessageV2Extension',
    'ephemeralMessage',
    'documentWithCaptionMessage',
    'deviceSentMessage'
  ];
  for (const w of wraps) {
    if (cur?.[w]?.message) cur = cur[w].message;
  }
  return cur;
}

// ===== الكود الأصلي بدون أي تغيير =====
const cse = {
  async execute(sock, msg) {
    const chatId = msg.key.remoteJid;
    const m = msg.message;

    try {
      const ctx =
        m?.extendedTextMessage?.contextInfo ||
        m?.imageMessage?.contextInfo ||
        m?.videoMessage?.contextInfo ||
        m?.audioMessage?.contextInfo ||
        m?.documentMessage?.contextInfo ||
        m?.stickerMessage?.contextInfo ||
        null;

      if (!ctx?.quotedMessage) {
        return sock.sendMessage(chatId, {
          text: '⚠️ لازم ترد على رسالة.'
        }, { quoted: msg });
      }

      let content = cloneDeep(ctx.quotedMessage);
      content = unwrap(content);
      stripQuotes(content);

      const types = Object.keys(content).join(',');
      console.log('[cse] types:', types);

      await sock.relayMessage(chatId, content, {});

      console.log('[cse] ✅ sent');
      await sock.sendMessage(chatId, { react: { text: '✅', key: msg.key } });

    } catch (err) {
      console.error('[cse] err:', err);
      await sock.sendMessage(chatId, {
        text: '❌ ' + (err?.message?.substring(0, 180) || err)
      }, { quoted: msg });
    }
  }
};

// ===== غلاف هيكل بوتك فقط =====
let handler = async (m, { conn }) => cse.execute(conn, m);

handler.help = ['cse'];
handler.tags = ['tools'];
handler.command = /^(cse)$/i;

export default handler;
