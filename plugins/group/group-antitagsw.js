const handler = async (m, { args, isAdmin, isOwner }) => {
  if (!m.isGroup) {
    return m.reply('هذه الخاصية تعمل داخل المجموعات فقط.');
  }

  if (!isAdmin && !isOwner) {
    return m.reply('هذه الخاصية مخصصة لمشرفي المجموعة.');
  }

  global.db.data.chats ||= {};
  const chat = global.db.data.chats[m.chat] ||= {};

  const option = (args[0] || '').toLowerCase();

  if (!['on', 'off'].includes(option)) {
    return m.reply('الاستخدام الصحيح:\n.antitagsw on\n.antitagsw off');
  }

  if (option === 'on') {
    if (chat.antitagsw) {
      return m.reply('مانع منشن الحالة مفعّل بالفعل في هذه المجموعة.');
    }

    chat.antitagsw = true;
    return m.reply('تم تفعيل مانع منشن الحالة في هذه المجموعة.');
  }

  if (!chat.antitagsw) {
    return m.reply('مانع منشن الحالة متوقف بالفعل.');
  }

  chat.antitagsw = false;
  return m.reply('تم إيقاف مانع منشن الحالة في هذه المجموعة.');
};

handler.before = async function (m, { isBotAdmin, isAdmin }) {
  if (!m.isGroup) return;
  if (m.isBaileys && m.fromMe) return;

  global.db.data.chats ||= {};
  const chat = global.db.data.chats[m.chat] ||= {};

  if (!chat.antitagsw) return;

  const isStatusMention =
    m.mtype === 'groupStatusMentionMessage' ||
    m.quoted?.mtype === 'groupStatusMentionMessage' ||
    Boolean(m.message?.groupStatusMentionMessage) ||
    (
      m.message?.protocolMessage &&
      m.message.protocolMessage.type === 25
    );

  if (!isStatusMention) return;

  const sender = m.sender;
  const mention = `@${sender.split('@')[0]}`;

  try {
    // حذف الرسالة إن كان البوت يملك الصلاحية
    if (isBotAdmin) {
      await this.sendMessage(m.chat, {
        delete: m.key
      });
    }

    // الأدمن لا يُطرد
    if (isAdmin) {
      return this.sendMessage(m.chat, {
        text:
          `تم اكتشاف منشن للمجموعة في حالة واتساب.\n\n` +
          `${mention} نرجو عدم تكرار ذلك.`,
        mentions: [sender]
      });
    }

    // العضو العادي يُطرد إذا كان البوت مشرفًا
    if (isBotAdmin) {
      await this.groupParticipantsUpdate(
        m.chat,
        [sender],
        'remove'
      );

      return this.sendMessage(m.chat, {
        text:
          `${mention} تم طردك بسبب منشن المجموعة في حالة واتساب.`,
        mentions: [sender]
      });
    }

    // إذا لم يكن البوت مشرفًا
    return this.sendMessage(m.chat, {
      text:
        `تم اكتشاف منشن للمجموعة في حالة واتساب.\n\n` +
        `${mention} نرجو عدم تكرار ذلك.`,
      mentions: [sender]
    });
  } catch (error) {
    console.error('خطأ في نظام منع منشن الحالة:', error);
  }
};

handler.command = ['antitagsw'];
handler.help = ['antitagsw on', 'antitagsw off'];
handler.tags = ['group'];
handler.group = true;

export default handler;
