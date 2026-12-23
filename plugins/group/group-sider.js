const INACTIVE_TIME = 7 * 24 * 60 * 60 * 1000;

const handler = async (
  m,
  { conn, args, groupMetadata, isBotAdmin }
) => {
  const option = (args[0] || '').toLowerCase();

  if (!['list', 'kick'].includes(option)) {
    return conn.reply(
      m.chat,
      `الاستخدام الصحيح:\n\n` +
      `.gcsider list - عرض الأعضاء غير النشطين\n` +
      `.gcsider kick - طرد الأعضاء غير النشطين`,
      m
    );
  }

  const now = Date.now();
  const users = global.db.data.users ||= {};

  const inactiveMembers = groupMetadata.participants.filter(
    participant => {
      const isAdmin =
        participant.admin === 'admin' ||
        participant.admin === 'superadmin';

      // لا تعرض المشرفين أو مالك المجموعة
      if (isAdmin) return false;

      // لا تطرد البوت نفسه
      if (participant.id === conn.user?.jid) return false;

      const userData = users[participant.id];

      // العضو الذي لا توجد له بيانات يعتبر غير نشط
      if (!userData) return true;

      const lastSeen = Number(userData.lastseen) || 0;

      return (
        lastSeen === 0 ||
        now - lastSeen >= INACTIVE_TIME
      );
    }
  );

  if (!inactiveMembers.length) {
    return conn.reply(
      m.chat,
      option === 'list'
        ? 'لا يوجد أعضاء غير نشطين في هذه المجموعة.'
        : 'لا يوجد أعضاء غير نشطين يمكن طردهم.',
      m
    );
  }

  const inactiveJids = inactiveMembers.map(
    participant => participant.id
  );

  if (option === 'list') {
    const groupName =
      groupMetadata.subject ||
      await conn.getName(m.chat);

    const list = inactiveJids
      .map(
        (jid, index) =>
          `${index + 1}. @${jid.split('@')[0]}`
      )
      .join('\n');

    return conn.reply(
      m.chat,
      `*الأعضاء غير النشطين في مجموعة ${groupName}:*\n\n` +
      `العدد: *${inactiveJids.length}*\n\n${list}`,
      m,
      {
        contextInfo: {
          mentionedJid: inactiveJids
        }
      }
    );
  }

  if (!isBotAdmin) {
    return conn.reply(
      m.chat,
      'يجب أن يكون البوت مشرفًا حتى يستطيع طرد الأعضاء.',
      m
    );
  }

  let removed = 0;
  let failed = 0;

  for (const jid of inactiveJids) {
    try {
      const result = await conn.groupParticipantsUpdate(
        m.chat,
        [jid],
        'remove'
      );

      if (
        result?.[0]?.status === '200' ||
        result?.[0]?.status === 'success'
      ) {
        removed++;
      } else {
        failed++;
      }
    } catch (error) {
      failed++;
      console.error(
        `فشل طرد ${jid}:`,
        error
      );
    }
  }

  return conn.reply(
    m.chat,
    `تم الانتهاء من العملية.\n\n` +
    `• تم الطرد: ${removed}\n` +
    `• فشل الطرد: ${failed}`,
    m
  );
};

handler.help = ['gcsider list', 'gcsider kick'];
handler.tags = ['group'];
handler.command = /^(sider|gcsider)$/i;
handler.group = true;
handler.botAdmin = true;

export default handler;
