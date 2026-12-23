// 𝐒𝐀𝐀𝐃 𝐁𝐎𝐓 — Question Group Selector
// في الخاص: .اختيار-سؤال ثم أرسل رقم القروب.

import fs from 'fs';
import path from 'path';

const dataDir = path.join(process.cwd(), 'src');
const groupFile = path.join(dataDir, 'saad-question-group.json');
const selections = new Map();
const SELECT_TIMEOUT = 2 * 60 * 1000;

if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

function saveGroup(jid, subject) {
  fs.writeFileSync(
    groupFile,
    JSON.stringify({ jid, subject, updatedAt: new Date().toISOString() }, null, 2)
  );
  global.saadQuestionGroup = jid;
}

function getGroups(conn) {
  if (typeof conn.groupFetchAllParticipating !== 'function') return [];
  return Object.values(conn.groupFetchAllParticipatingCache || {});
}

function clearSelection(sender) {
  const session = selections.get(sender);
  if (session?.timer) clearTimeout(session.timer);
  selections.delete(sender);
}

const handler = async (m, { conn, text }) => {
  if (m.isGroup) return m.reply('❌ أرسل هذا الأمر في الخاص.');

  const sender = String(m.sender || m.chat);
  const input = String(text || '').trim();
  const current = selections.get(sender);

  if (current && /^\d+$/.test(input)) {
    const index = Number(input) - 1;
    const chosen = current.groups[index];

    if (!chosen) return m.reply('❌ الرقم غير موجود في القائمة. أرسل رقمًا صحيحًا.');

    clearSelection(sender);
    saveGroup(chosen.id, chosen.subject);

    return m.reply(
`✅ تم اختيار القروب لاستقبال الإجابات:

🏷️ ${chosen.subject}
🆔 ${chosen.id}

الآن أرسل .سؤال في الخاص لبدء النموذج.`
    );
  }

  clearSelection(sender);

  if (typeof conn.groupFetchAllParticipating !== 'function') {
    return m.reply('❌ إصدار Baileys الحالي لا يدعم جلب قائمة القروبات.');
  }

  let rawGroups;
  try {
    rawGroups = await conn.groupFetchAllParticipating();
  } catch (error) {
    console.error('[SAAD GROUP LIST]', error);
    return m.reply('❌ تعذر جلب القروبات من واتساب.');
  }

  const groups = Object.values(rawGroups || {})
    .filter(group => group?.id?.endsWith('@g.us'))
    .map(group => ({
      id: group.id,
      subject: group.subject || group.id
    }))
    .sort((a, b) => a.subject.localeCompare(b.subject))
    .slice(0, 80);

  if (!groups.length) return m.reply('❌ لا يوجد قروب متاح لهذا البوت.');

  selections.set(sender, {
    groups,
    timer: setTimeout(() => selections.delete(sender), SELECT_TIMEOUT)
  });

  const list = groups
    .map((group, index) => `${index + 1}. ${group.subject}\n   ${group.id}`)
    .join('\n\n');

  return m.reply(
`╭━━〔 𝐒𝐀𝐀𝐃 𝐁𝐎𝐓 〕━━╮
│ اختر قروب استقبال الإجابات
╰━━━━━━━━━━━━━━━━━━╯

${list}

أرسل رقم القروب فقط خلال دقيقتين.`
  );
};

handler.help = ['اختيار-سؤال'];
handler.tags = ['owner', 'tools'];
handler.command = /^(اختيار-سؤال|اختيار_سؤال|سؤال-قروب)$/i;
handler.group = false;
handler.limit = false;

export default handler;
