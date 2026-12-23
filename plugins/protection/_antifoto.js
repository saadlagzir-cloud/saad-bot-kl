const handler = async function (m, { args, isAdmin, isOwner }) {
  if (!m.isGroup) {
    return m.reply('هذا الأمر يعمل داخل المجموعات فقط.');
  }

  if (!isAdmin && !isOwner) {
    return m.reply('هذا الأمر مخصص لمشرفي المجموعة فقط.');
  }

  if (!global.db.data.chats) {
    global.db.data.chats = {};
  }

  if (!global.db.data.chats[m.chat]) {
    global.db.data.chats[m.chat] = {};
  }

  const chat = global.db.data.chats[m.chat];
  const option = String(args[0] || '').toLowerCase();

  if (option === 'on' || option === 'تشغيل') {
    if (chat.antiFoto) {
      return m.reply('مانع الصور مفعّل بالفعل في هذه المجموعة.');
    }

    chat.antiFoto = true;

    return m.reply(
      '✅ تم تفعيل مانع الصور في هذه المجموعة.\n' +
      'سيتم حذف صور الأعضاء العاديين فقط.'
    );
  }

  if (
    option === 'off' ||
    option === 'إيقاف' ||
    option === 'ايقاف'
  ) {
    if (!chat.antiFoto) {
      return m.reply('مانع الصور متوقف بالفعل في هذه المجموعة.');
    }

    chat.antiFoto = false;

    return m.reply(
      '❌ تم إيقاف مانع الصور في هذه المجموعة.'
    );
  }

  return m.reply(
    'طريقة الاستخدام:\n\n' +
    '.antifoto on\n' +
    '.antifoto off'
  );
};

handler.before = async function (m, { isAdmin, isBotAdmin }) {
  if (!m.isGroup) return;
  if (m.isBaileys && m.fromMe) return;
  if (m.mtype !== 'imageMessage') return;

  if (!global.db.data.chats) {
    global.db.data.chats = {};
  }

  if (!global.db.data.chats[m.chat]) {
    global.db.data.chats[m.chat] = {};
  }

  const chat = global.db.data.chats[m.chat];

  // لا يعمل إذا كان متوقفًا
  if (!chat.antiFoto) return;

  // الأدمن لا يتم حذف صوره
  if (isAdmin) return;

  // يجب أن يكون البوت مشرفًا
  if (!isBotAdmin) return;

  try {
    await this.sendMessage(m.chat, {
      delete: m.key
    });
  } catch (error) {
    console.error(
      'خطأ في حذف الصورة:',
      error
    );
  }
};

handler.help = [
  'antifoto on',
  'antifoto off'
];

handler.tags = ['group'];
handler.command = /^antifoto$/i;
handler.group = true;

export default handler;
