// 𝐒𝐀𝐀𝐃 𝐁𝐎𝐓 - حارس دخول فوري للأعضاء

import { listElite } from '../../src/core/elite.js';

const GUARD_STATE = Symbol('instantDeviceGuard');
const OWNER_DELAY = 300;

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

function cleanDigits(value) {
  return String(value || '').replace(/\D/g, '');
}

function normalizeJid(value) {
  const text = String(value || '').trim();

  if (!text) return '';
  if (text.includes('@')) return text.split(':')[0].toLowerCase();

  const number = cleanDigits(text);
  return number ? `${number}@s.whatsapp.net` : '';
}

function collectNumbers(value, result = []) {
  if (Array.isArray(value)) {
    for (const item of value) collectNumbers(item, result);
    return result;
  }

  const number = cleanDigits(value);

  if (number && !result.includes(number)) {
    result.push(number);
  }

  return result;
}

/*
 * أضف هنا أرقامًا تريد استثناءها دائمًا.
 * لا يمكن معرفة أن الشخص "يستخدم بوتًا" تلقائيًا من Baileys؛
 * لذلك الاستثناء يكون برقم الهاتف أو عبر global.botUsers.
 */
const FIXED_EXCEPTIONS = [];

function getExceptions() {
  const values = [...FIXED_EXCEPTIONS];

  collectNumbers(global.deviceGuardExceptions, values);
  collectNumbers(global.botUsers, values);
  collectNumbers(global.botNumbers, values);

  return new Set(values);
}

function isAdmin(participant) {
  return Boolean(
    participant && (
      participant.admin === 'admin' ||
      participant.admin === 'superadmin' ||
      participant.admin === 'creator'
    )
  );
}

function getParticipantJid(participant) {
  if (!participant) return '';

  return normalizeJid(
    participant.phoneNumber ||
    participant.pn ||
    participant.jid ||
    participant.id
  );
}

function getParticipantNumber(participant) {
  if (!participant) return '';

  const values = [
    participant.phoneNumber,
    participant.pn,
    participant.jid,
    participant.id
  ];

  for (const value of values) {
    const text = String(value || '');

    if (text.includes('@lid')) continue;

    const number = cleanDigits(text);
    if (number) return number;
  }

  return '';
}

function getBotJids(conn) {
  return new Set([
    normalizeJid(conn.user?.id),
    normalizeJid(conn.user?.jid),
    normalizeJid(conn.user?.lid)
  ].filter(Boolean));
}

function isBotAdmin(metadata, conn) {
  const botJids = getBotJids(conn);

  return (metadata.participants || []).some(participant => {
    return botJids.has(getParticipantJid(participant)) &&
      isAdmin(participant);
  });
}

async function getDeviceCount(conn, participant) {
  if (typeof conn.getUSyncDevices !== 'function') {
    return null;
  }

  const candidates = [
    participant.phoneNumber,
    participant.pn,
    participant.jid,
    participant.id
  ]
    .map(normalizeJid)
    .filter(Boolean);

  const tried = new Set();

  for (const jid of candidates) {
    if (tried.has(jid)) continue;
    tried.add(jid);

    try {
      const result = await conn.getUSyncDevices(
        [jid],
        false,
        true
      );

      if (Array.isArray(result)) {
        return result.length + 1;
      }
    } catch (error) {
      console.error(
        `فشل فحص أجهزة ${jid}:`,
        error?.message || error
      );
    }
  }

  return null;
}

function getStates(conn) {
  if (!conn[GUARD_STATE]) {
    conn[GUARD_STATE] = new Map();
  }

  return conn[GUARD_STATE];
}

async function sendOwnerReport(conn, data) {
  const { bot, list } = listElite();
  const owners = collectNumbers([bot, list])
    .map(number => `${number}@s.whatsapp.net`);

  if (!owners.length) return;

  const report =
    `⚠️ *حارس دخول فوري*\n\n` +
    `المجموعة: ${data.groupName}\n` +
    `رقم العضو: ${data.number || 'غير متاح؛ ظهر LID فقط'}\n` +
    `الأجهزة: ${data.devices}\n` +
    `الإجراء: ${data.action}`;

  for (const owner of [...new Set(owners)]) {
    try {
      await conn.sendMessage(owner, { text: report });
    } catch (error) {
      console.error(
        `تعذر إرسال تقرير الحارس إلى ${owner}:`,
        error?.message || error
      );
    }

    await sleep(OWNER_DELAY);
  }
}

async function handleNewMember(conn, update, rawParticipant) {
  if (!update?.id || update.action !== 'add') return;

  let metadata;

  try {
    metadata = await conn.groupMetadata(update.id);
  } catch (error) {
    console.error('تعذر جلب بيانات المجموعة:', error);
    return;
  }

  const participant = (metadata.participants || []).find(item => {
    return String(item.id) === String(rawParticipant) ||
      getParticipantJid(item) === normalizeJid(rawParticipant);
  }) || { id: rawParticipant };

  const jid = getParticipantJid(participant);
  const number = getParticipantNumber(participant);
  const exceptions = getExceptions();
  const botJids = getBotJids(conn);

  if (!jid) return;
  if (botJids.has(jid)) return;
  if (isAdmin(participant)) return;
  if (exceptions.has(number) || exceptions.has(cleanDigits(jid))) return;

  const deviceCount = await getDeviceCount(
    conn,
    participant
  );

  // لا يوجد إجراء إذا تعذر الفحص، لتجنب الطرد الخاطئ.
  if (deviceCount === null || deviceCount <= 1) return;

  const groupName = metadata.subject || update.id;

  if (!isBotAdmin(metadata, conn)) {
    await sendOwnerReport(conn, {
      groupName,
      number,
      devices: deviceCount,
      action: 'تعذر الطرد؛ البوت ليس مشرفًا'
    });
    return;
  }

  try {
    await conn.groupParticipantsUpdate(
      update.id,
      [participant.id || jid],
      'remove'
    );

    await sendOwnerReport(conn, {
      groupName,
      number,
      devices: deviceCount,
      action: 'تمت محاولة الطرد فورًا'
    });
  } catch (error) {
    console.error(`تعذر طرد ${jid}:`, error);

    await sendOwnerReport(conn, {
      groupName,
      number,
      devices: deviceCount,
      action: 'فشل الطرد بسبب خطأ في الصلاحيات أو الاتصال'
    });
  }
}

function enableGuard(conn, groupId) {
  const states = getStates(conn);
  const oldState = states.get(groupId);

  if (oldState?.enabled) return false;

  const state = {
    enabled: true,
    listener: null
  };

  state.listener = async update => {
    try {
      if (!update || update.id !== groupId) return;
      if (update.action !== 'add') return;

      for (const participant of update.participants || []) {
        await handleNewMember(
          conn,
          update,
          participant
        );
      }
    } catch (error) {
      console.error('instant device guard:', error);
    }
  };

  conn.ev.on('group-participants.update', state.listener);
  states.set(groupId, state);

  return true;
}

function disableGuard(conn, groupId) {
  const states = getStates(conn);
  const state = states.get(groupId);

  if (!state) return false;

  if (state.listener) {
    conn.ev.off(
      'group-participants.update',
      state.listener
    );
  }

  states.delete(groupId);
  return true;
}

const handler = async (
  m,
  { conn, args }
) => {
  if (!m.isGroup) {
    return m.reply('❌ هذا الأمر يعمل داخل المجموعات فقط.');
  }

  const action = String(args[0] || 'status').toLowerCase();

  if (
    action === 'on' ||
    action === 'تشغيل' ||
    action === 'start'
  ) {
    const started = enableGuard(conn, m.chat);

    return m.reply(
      started
        ? '✅ تم تشغيل حارس الدخول الفوري.'
        : 'ℹ️ الحارس يعمل بالفعل في هذه المجموعة.'
    );
  }

  if (
    action === 'off' ||
    action === 'إيقاف' ||
    action === 'stop'
  ) {
    const stopped = disableGuard(conn, m.chat);

    return m.reply(
      stopped
        ? '✅ تم إيقاف حارس الدخول.'
        : 'ℹ️ الحارس متوقف أصلًا.'
    );
  }

  const active = Boolean(getStates(conn).get(m.chat));

  return m.reply(
    active
      ? '✅ حارس الدخول يعمل حاليًا.'
      : '⛔ حارس الدخول متوقف.'
  );
};

handler.help = [
  'حارس on',
  'حارس off',
  'حارس status'
];
handler.tags = ['group'];
handler.command = /^(حارس|deviceguard)$/i;
handler.group = true;
handler.botAdmin = false;

export default handler;
