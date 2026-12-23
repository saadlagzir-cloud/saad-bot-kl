// 𝐒𝐀𝐀𝐃 𝐁𝐎𝐓 — Private Question Flow
// .سؤال في الخاص ثم يرسل المستخدم الاسم والإجابة في رسالة واحدة.

import fs from 'fs';
import path from 'path';

const sessions = new Map();
const TIME_LIMIT = 60 * 1000;
const selectedGroupFile = path.join(process.cwd(), 'src', 'saad-question-group.json');

function getTargetGroup() {
  let group = global.saadQuestionGroup || '';

  if (!group && fs.existsSync(selectedGroupFile)) {
    try {
      group = JSON.parse(fs.readFileSync(selectedGroupFile, 'utf8')).jid || '';
    } catch {
      group = '';
    }
  }

  return typeof group === 'string' && group.endsWith('@g.us') ? group : '';
}

function numberOf(jid) {
  return String(jid || '').split('@')[0].replace(/\D/g, '') || 'غير متاح';
}

function parseAnswer(text) {
  const lines = String(text || '')
    .split(/\r?\n/)
    .map(line => line.trim())
    .filter(Boolean);

  if (lines.length < 2) return null;

  const name = lines[0]
    .replace(/^(الاسم|اسمك|name)\s*[:：-]?\s*/i, '')
    .trim();

  const answer = lines
    .slice(1)
    .join('\n')
    .replace(/^(الإجابة|الاجابة|جوابك|answer)\s*[:：-]?\s*/i, '')
    .trim();

  if (!name || !answer) return null;
  return { name, answer };
}

function clearSession(sender) {
  const session = sessions.get(sender);
  if (session?.timer) clearTimeout(session.timer);
  sessions.delete(sender);
}

const handler = async (m, { conn }) => {
  if (m.isGroup) {
    return m.reply('❌ أرسل الأمر في الخاص فقط.');
  }

  const targetGroup = getTargetGroup();
  if (!targetGroup) {
    return m.reply(
      '❌ لم تحدد قروب استقبال الإجابات. أرسل .اختيار-سؤال أولًا في الخاص.'
    );
  }

  const sender = String(m.sender || m.chat);
  clearSession(sender);

  const timer = setTimeout(() => {
    sessions.delete(sender);
  }, TIME_LIMIT);

  sessions.set(sender, { timer });

  return m.reply(
`╭━━〔 𝐒𝐀𝐀𝐃 𝐁𝐎𝐓 〕━━╮
│ 𝐐𝐔𝐄𝐒𝐓𝐈𝐎𝐍
╰━━━━━━━━━━━━━━━━━━╯

اكتب اسمك ثم إجابتك في رسالة واحدة.

مثال:
أحمد
رأيي أن البوت ممتاز

⏱️ لديك دقيقة واحدة فقط.`
  );
};

handler.before = async function (m, { conn }) {
  if (m.isGroup || m.fromMe) return false;

  const sender = String(m.sender || m.chat);
  if (!sessions.has(sender)) return false;

  const text = String(m.text || '').trim();
  if (!text || /^(\.سؤال|\.السؤال)$/i.test(text)) return false;

  const parsed = parseAnswer(text);
  if (!parsed) {
    await m.reply(
      '❌ أرسل الاسم في السطر الأول والإجابة في السطر الثاني، مثل:\n\nأحمد\nإجابتي هنا'
    );
    return true;
  }

  const targetGroup = getTargetGroup();
  clearSession(sender);

  try {
    await conn.sendMessage(targetGroup, {
      text:
`╭━━〔 𝐒𝐀𝐀𝐃 𝐁𝐎𝐓 • 𝐐𝐔𝐄𝐒𝐓 〕━━╮
│ إجابة جديدة
╰━━━━━━━━━━━━━━━━━━━━╯

👤 الاسم: ${parsed.name}
💬 الإجابة:
${parsed.answer}

📞 المرسل: +${numberOf(sender)}`
    });

    await m.reply('✅ تم إرسال إجابتك إلى القروب.');
  } catch (error) {
    console.error('[SAAD QUESTION]', error);
    await m.reply('❌ فشل إرسال الإجابة. تأكد من رقم القروب وصلاحيات البوت.');
  }

  return true;
};

handler.help = ['سؤال'];
handler.tags = ['main', 'tools'];
handler.command = /^(سؤال|السؤال)$/i;
handler.group = false;
handler.limit = false;

export default handler;
