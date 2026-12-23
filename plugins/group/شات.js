import { generateWAMessageFromContent } from '@whiskeysockets/baileys';

let handler = async (m, { conn, usedPrefix, command, args }) => {
  if (!m.isGroup) return m.reply('❌ هذا الأمر يعمل فقط داخل المجموعات!');

  // التعامل مع تحديد الوقت مباشرة عبر الأمر (مثال: .مؤقت 10m أو .group 10m)
  let duration = args[0];
  if (duration && /^\d+[smh]$/i.test(duration)) {
    return await setGroupTimer(conn, m, duration);
  }

  // عرض قائمة التحكم التفاعلية بالأزرار
  const caption = `*⚙️ لوحة التحكم في المجموعة*

_اختر الإجراء المطلوب من القائمة أدناه:_`;

  const rows = [
    {
      title: '🔓 فتح المجموعة',
      description: 'السماح للجميع بإرسال الرسائل',
      id: `${usedPrefix}group_action open`
    },
    {
      title: '🔒 قفل المجموعة',
      description: 'السماح للمشرفين فقط بإرسال الرسائل',
      id: `${usedPrefix}group_action close`
    },
    {
      title: '⏱️ إغلاق مؤقت (5 دقائق)',
      description: 'قفل الدردشة تلقائيًا لمدة 5 دقائق',
      id: `${usedPrefix}group_action 5m`
    },
    {
      title: '⏱️ إغلاق مؤقت (15 دقيقة)',
      description: 'قفل الدردشة تلقائيًا لمدة 15 دقيقة',
      id: `${usedPrefix}group_action 15m`
    },
    {
      title: '⏱️ إغلاق مؤقت (ساعة)',
      description: 'قفل الدردشة تلقائيًا لمدة ساعة واحدة',
      id: `${usedPrefix}group_action 1h`
    }
  ];

  const buttons = [
    {
      name: 'single_select',
      buttonParamsJson: JSON.stringify({
        title: 'اختر الإجراء',
        sections: [
          {
            title: 'إعدادات الدردشة',
            rows: rows
          }
        ]
      })
    }
  ];

  const msg = generateWAMessageFromContent(m.chat, {
    viewOnceMessage: {
      message: {
        interactiveMessage: {
          body: { text: caption },
          nativeFlowMessage: { buttons }
        },
      },
    },
  }, { userJid: conn.user.jid, quoted: m });

  await conn.relayMessage(m.chat, msg.message, { messageId: msg.key.id });
};

// المعالج الداخلي للرد على اختيارات الأزرار
handler.before = async function (m, { conn }) {
  if (!m.text || !m.text.startsWith('.group_action')) return;
  if (!m.isGroup) return;

  const args = m.text.split(' ');
  const action = args[1];

  if (action === 'open') {
    await conn.groupSettingUpdate(m.chat, 'not_announcement');
    await m.reply('🔓 تم فتح المجموعة، يمكن للجميع إرسال الرسائل الآن.');
  } else if (action === 'close') {
    await conn.groupSettingUpdate(m.chat, 'announcement');
    await m.reply('🔒 تم قفل المجموعة، الإرسال مقتصر على المشرفين فقط.');
  } else if (/^\d+[smh]$/i.test(action)) {
    await setGroupTimer(conn, m, action);
  }
};

// دالة حساب المؤقت وتفيذه
async function setGroupTimer(conn, m, timeStr) {
  let timeValue = parseInt(timeStr);
  let unit = timeStr.slice(-1).toLowerCase();
  let ms = 0;

  if (unit === 's') ms = timeValue * 1000;
  else if (unit === 'm') ms = timeValue * 60 * 1000;
  else if (unit === 'h') ms = timeValue * 60 * 60 * 1000;

  if (ms <= 0) return m.reply('❌ التوقيت غير صحيح!');

  await conn.groupSettingUpdate(m.chat, 'announcement');
  await m.reply(`🔒 تم قفل المجموعة مؤقتًا لمدة *${timeStr}*. ستُفتح تلقائيًا بعد انتهاء الوقت.`);

  setTimeout(async () => {
    await conn.groupSettingUpdate(m.chat, 'not_announcement');
    await conn.sendMessage(m.chat, { text: '🔓 انتهت مدة القفل المؤقت، تم فتح المجموعة تلقائيًا!' });
  }, ms);
}

handler.help = ['جروب'];
handler.tags = ['group'];
handler.command = /^(جروب|شات|مؤقت|افتح|اقفل|group)$/i;

handler.botAdmin = true;

export default handler;
