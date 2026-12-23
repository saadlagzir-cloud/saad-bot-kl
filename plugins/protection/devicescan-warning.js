import { jidDecode } from '@whiskeysockets/baileys';

const CHUNK_SIZE = 20;
const MAX_RETRIES = 2;
const REQUEST_DELAY = 800;
const WARNING_DELAY = 5000;

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

function chunk(list, size) {
  const result = [];

  for (let i = 0; i < list.length; i += size) {
    result.push(list.slice(i, i + size));
  }

  return result;
}

function normalizeJid(value) {
  const text = String(value || '').trim();

  if (!text) return '';

  if (text.includes('@')) {
    return text.split(':')[0].toLowerCase();
  }

  const number = text.replace(/[^0-9]/g, '');

  if (!number) return '';

  return `${number}@s.whatsapp.net`;
}

function getBotJid(conn) {
  const id = conn.user && conn.user.id
    ? conn.user.id
    : '';

  if (!id) return '';

  try {
    const decoded = jidDecode(id);
    const user = decoded && decoded.user
      ? decoded.user
      : id.split('@')[0];

    return normalizeJid(user);
  } catch {
    return normalizeJid(id);
  }
}

function isAdminParticipant(participant) {
  if (!participant) return false;

  return (
    participant.admin === 'admin' ||
    participant.admin === 'superadmin'
  );
}

function getDeviceNumber(value) {
  const device = Number(value);
  return Number.isFinite(device) ? device : 0;
}

async function scanDevices(conn, jids) {
  const devices = new Map();
  const failed = [];

  if (typeof conn.getUSyncDevices !== 'function') {
    return {
      devices,
      failed: jids.slice(),
      unsupported: true
    };
  }

  const groups = chunk(jids, CHUNK_SIZE);

  for (const group of groups) {
    let response = null;

    for (
      let attempt = 0;
      attempt < MAX_RETRIES && !response;
      attempt++
    ) {
      try {
        response = await conn.getUSyncDevices(
          group,
          false,
          false
        );
      } catch (error) {
        if (attempt + 1 < MAX_RETRIES) {
          await sleep(1500);
        }
      }
    }

    if (!response) {
      failed.push(...group);
      continue;
    }

    for (const item of response) {
      const user = normalizeJid(
        item.user || item.jid
      );

      const device = getDeviceNumber(item.device);

      if (!user || device <= 0) continue;

      let current = devices.get(user);

      if (!current) {
        current = {
          devices: [],
          business: false
        };
      }

      if (device === 99) {
        current.business = true;
      } else if (!current.devices.includes(device)) {
        current.devices.push(device);
      }

      devices.set(user, current);
    }

    await sleep(REQUEST_DELAY);
  }

  return {
    devices,
    failed,
    unsupported: false
  };
}

function hasMultipleDevices(info) {
  return Boolean(
    info &&
    Array.isArray(info.devices) &&
    info.devices.length > 1
  );
}

function findTargets(participants, deviceMap, botJid) {
  const targets = [];

  for (const entry of deviceMap.entries()) {
    const jid = entry[0];
    const info = entry[1];

    if (jid === botJid) continue;
    if (!hasMultipleDevices(info)) continue;

    const participant = participants.find(item => {
      return normalizeJid(item.id) === jid;
    });

    if (!participant) continue;
    if (isAdminParticipant(participant)) continue;

    targets.push({
      jid,
      devices: info.devices
    });
  }

  return targets;
}

function formatTargets(targets) {
  return targets.map((target, index) => {
    return (
      `${index + 1}. @${target.jid.split('@')[0]}\n` +
      `   الأجهزة الظاهرة: ${target.devices.join(', ')}`
    );
  }).join('\n\n');
}

async function warnBeforeKick(conn, groupId, target) {
  const mention = `@${target.jid.split('@')[0]}`;

  await conn.sendMessage(groupId, {
    text:
      `⚠️ *تنبيه قبل الطرد*\n\n` +
      `${mention} تم رصد أكثر من جهاز مرتبط بحسابك.\n` +
      `سيتم طردك خلال 5 ثوانٍ.\n\n` +
      `إذا كان هذا خطأ، تواصل مع مشرف المجموعة.`,
    mentions: [target.jid]
  });

  try {
    await conn.sendMessage(target.jid, {
      text:
        `⚠️ تنبيه من المجموعة\n\n` +
        `تم رصد أجهزة متعددة مرتبطة بحسابك، ` +
        `وقد يتم إخراجك من المجموعة.`
    });
  } catch {
    // قد تمنع إعدادات الخصوصية إرسال الرسالة الخاصة.
  }

  await sleep(WARNING_DELAY);
}

async function ensureUserRecord(jid) {
  if (!global.db) return null;
  if (!global.db.data) global.db.data = {};
  if (!global.db.data.users) global.db.data.users = {};
  if (!global.db.data.users[jid]) {
    global.db.data.users[jid] = {};
  }

  return global.db.data.users[jid];
}

const handler = async (
  m,
  {
    conn,
    args,
    participants,
    isAdmin,
    isOwner,
    isBotAdmin
  }
) => {
  if (!m.isGroup) {
    return m.reply('هذا الأمر يعمل داخل المجموعات فقط.');
  }

  if (!isAdmin && !isOwner) {
    return m.reply('هذا الأمر مخصص لمشرفي المجموعة.');
  }

  const action = String(args[0] || 'list').toLowerCase();

  if (
    action !== 'list' &&
    action !== 'kick' &&
    action !== 'طرد' &&
    action !== 'حظر'
  ) {
    return m.reply(
      `الاستخدام الصحيح:\n\n` +
      `.devicescan list\n` +
      `.devicescan kick`
    );
  }

  if (action !== 'list' && !isBotAdmin) {
    return m.reply(
      'يجب أن يكون البوت مشرفًا حتى يستطيع الطرد.'
    );
  }

  const memberJids = participants
    .map(participant => normalizeJid(participant.id))
    .filter(Boolean);

  if (!memberJids.length) {
    return m.reply('لم أجد أعضاء لفحصهم.');
  }

  await m.reply(
    `⏳ جارٍ فحص أجهزة ${memberJids.length} عضوًا...`
  );

  try {
    const result = await scanDevices(
      conn,
      memberJids
    );

    if (result.unsupported) {
      return m.reply(
        '❌ إصدار Baileys لديك لا يدعم getUSyncDevices.'
      );
    }

    const botJid = getBotJid(conn);
    const targets = findTargets(
      participants,
      result.devices,
      botJid
    );

    if (!targets.length) {
      return m.reply(
        '✅ لم يتم العثور على أعضاء عاديين لديهم أكثر من جهاز ظاهر.'
      );
    }

    if (action === 'list') {
      let message =
        `*الأعضاء الذين لديهم أجهزة متعددة:*\n\n`;

      message += formatTargets(targets);

      if (result.failed.length) {
        message +=
          `\n\n⚠️ تعذر فحص ${result.failed.length} عضوًا.`;
      }

      message +=
        `\n\nللتنبيه ثم الحظر والطرد استخدم:\n` +
        `.devicescan kick`;

      return conn.reply(
        m.chat,
        message,
        m,
        {
          contextInfo: {
            mentionedJid: targets.map(target => target.jid)
          }
        }
      );
    }

    let removed = 0;
    let failed = 0;

    for (const target of targets) {
      try {
        await warnBeforeKick(
          conn,
          m.chat,
          target
        );

        const user = await ensureUserRecord(target.jid);

        if (user) {
          user.banned = true;
          user.banReason = 'أجهزة متعددة حسب فحص المشرف';
          user.banTime = Date.now();
        }

        const response =
          await conn.groupParticipantsUpdate(
            m.chat,
            [target.jid],
            'remove'
          );

        const status = response && response[0]
          ? String(response[0].status)
          : '';

        if (
          status === '200' ||
          status === 'success'
        ) {
          removed++;
        } else {
          failed++;
        }
      } catch (error) {
        failed++;
        console.error(
          `فشل تحذير أو طرد ${target.jid}:`,
          error
        );
      }

      await sleep(500);
    }

    return m.reply(
      `تمت معالجة الأعضاء.\n\n` +
      `• تم الحظر والطرد: ${removed}\n` +
      `• فشل: ${failed}\n` +
      `• تم استثناء الأدمن والبوت.`
    );
  } catch (error) {
    console.error('Device scan error:', error);

    return m.reply(
      `❌ حدث خطأ أثناء الفحص:\n` +
      `${error.message || error}`
    );
  }
};

handler.help = [
  'devicescan list',
  'devicescan kick'
];
handler.tags = ['group'];
handler.command = /^(devicescan|فحص_الجلسات)$/i;
handler.group = true;
handler.botAdmin = true;

export default handler;
