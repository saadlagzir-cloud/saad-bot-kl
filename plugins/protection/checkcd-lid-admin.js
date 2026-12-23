// 𝐒𝐀𝐀𝐃 𝐁𝐎𝐓 - فحص الأجهزة باستخدام LID والرقم الحقيقي

const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

function cleanDigits(value) {
  return String(value || '').replace(/\D/g, '');
}

function isLid(value) {
  return String(value || '').toLowerCase().includes('@lid');
}

function isPhoneJid(value) {
  return String(value || '')
    .toLowerCase()
    .includes('@s.whatsapp.net');
}

function makeLidJid(value) {
  const text = String(value || '').trim();

  if (!text) return '';
  if (isLid(text)) return text.split(':')[0].toLowerCase();

  const digits = cleanDigits(text);
  return digits ? `${digits}@lid` : '';
}

function makePhoneJid(value) {
  const text = String(value || '').trim();

  if (!text || isLid(text)) return '';
  if (isPhoneJid(text)) return text.split(':')[0].toLowerCase();

  const digits = cleanDigits(text);
  return digits ? `${digits}@s.whatsapp.net` : '';
}

function getIdentifiers(participant) {
  const item = participant || {};
  const rawId = String(item.id || item.jid || '').trim();

  // في بعض إصدارات Baileys يكون id هو LID، وفي إصدارات أخرى
  // يكون الحقل lid منفصلًا عن jid/phoneNumber.
  const lidRaw =
    item.lid ||
    (isLid(rawId) ? rawId : '');

  const phoneRaw =
    item.phoneNumber ||
    item.pn ||
    (isPhoneJid(item.jid) ? item.jid : '') ||
    (isPhoneJid(rawId) ? rawId : '');

  const lidJid = makeLidJid(lidRaw);
  const phoneJid = makePhoneJid(phoneRaw);
  const nativeJid = isLid(rawId)
    ? ''
    : makePhoneJid(rawId);

  const scanJids = [
    // الفحص يبدأ بالـLID كما طلبت.
    lidJid,
    phoneJid,
    nativeJid
  ].filter(Boolean);

  return {
    nativeId: rawId,
    lidJid,
    lidDigits: cleanDigits(lidJid),
    phoneJid: phoneJid || nativeJid,
    phoneDigits: cleanDigits(phoneJid || nativeJid),
    scanJids: [...new Set(scanJids)]
  };
}

function getContext(m) {
  return (
    m.message?.extendedTextMessage?.contextInfo ||
    m.message?.imageMessage?.contextInfo ||
    m.message?.videoMessage?.contextInfo ||
    {}
  );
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

function collectDigits(value, result = []) {
  if (Array.isArray(value)) {
    for (const item of value) collectDigits(item, result);
    return result;
  }

  const digits = cleanDigits(value);

  if (digits && !result.includes(digits)) {
    result.push(digits);
  }

  return result;
}

function getConfiguredExceptions() {
  const values = [];

  collectDigits(global.deviceScanExceptions, values);
  collectDigits(global.deviceGuardExceptions, values);
  collectDigits(global.botUsers, values);
  collectDigits(global.botNumbers, values);

  return new Set(values);
}

function getBotIdentifiers(conn) {
  const result = [];

  collectDigits(conn.user?.id, result);
  collectDigits(conn.user?.jid, result);
  collectDigits(conn.user?.lid, result);

  return new Set(result);
}

async function getGroupMetadata(conn, chat) {
  try {
    return await conn.groupMetadata(chat);
  } catch {
    return null;
  }
}

async function getDeviceCountByLid(conn, identifiers) {
  if (typeof conn.getUSyncDevices !== 'function') {
    return null;
  }

  const candidates = identifiers.scanJids;

  for (const jid of candidates) {
    try {
      const result = await conn.getUSyncDevices(
        [jid],
        false,
        true
      );

      if (Array.isArray(result)) {
        return {
          count: result.length + 1,
          checkedJid: jid
        };
      }
    } catch (error) {
      console.error(
        `فشل فحص ${jid}:`,
        error?.message || error
      );
    }
  }

  return null;
}

function getMentionJid(identifiers) {
  // المنشن يحتاج JID قابلًا للمنشن. إذا توفر رقم حقيقي نستخدمه،
  // وإلا نستخدم الـnative id الذي جاء من المجموعة.
  return identifiers.phoneJid || identifiers.nativeId || identifiers.lidJid;
}

function getVisibleNumber(identifiers) {
  return identifiers.phoneDigits || 'غير متاح؛ ظهر LID فقط';
}

async function scanAllMembers(m, conn) {
  const metadata = await getGroupMetadata(conn, m.chat);

  if (!metadata) {
    return m.reply('❌ تعذر جلب بيانات المجموعة.');
  }

  const participants = metadata.participants || [];
  const botIds = getBotIdentifiers(conn);
  const exceptions = getConfiguredExceptions();
  const targets = [];

  for (const participant of participants) {
    const identifiers = getIdentifiers(participant);
    const number = identifiers.phoneDigits;
    const lid = identifiers.lidDigits;

    if (!identifiers.scanJids.length) continue;
    if (isAdmin(participant)) continue;
    if (botIds.has(number) || botIds.has(lid)) continue;
    if (exceptions.has(number) || exceptions.has(lid)) continue;

    targets.push({
      participant,
      identifiers
    });
  }

  if (!targets.length) {
    return m.reply('ℹ️ لا يوجد أعضاء قابلون للفحص.');
  }

  // لا نرسل رسالة بداية؛ التقرير يُرسل بعد اكتمال القائمة كلها.
  const multiple = [];
  let failed = 0;

  for (const target of targets) {
    const result = await getDeviceCountByLid(
      conn,
      target.identifiers
    );

    if (!result) {
      failed++;
    } else if (result.count > 1) {
      multiple.push({
        ...target,
        count: result.count,
        checkedJid: result.checkedJid
      });
    }

    await sleep(250);
  }

  let report =
    `📋 *نتيجة فحص الأجهزة*\n\n` +
    `🏷️ المجموعة: ${metadata.subject || m.chat}\n` +
    `👥 تم فحص: ${targets.length}\n` +
    `⚠️ متعددة الأجهزة: ${multiple.length}\n` +
    `🔎 طريقة الفحص: LID أولًا\n` +
    `━━━━━━━━━━━━━━━━\n\n`;

  if (!multiple.length) {
    report += '✅ لم يتم العثور على حسابات متعددة الأجهزة.';
  } else {
    for (const [index, item] of multiple.entries()) {
      const number = getVisibleNumber(item.identifiers);
      const lid = item.identifiers.lidDigits || 'غير متاح';

      report +=
        `*${index + 1}.* @${number !== 'غير متاح؛ ظهر LID فقط' ? number : lid}\n` +
        `   🔢 الرقم: ${number}\n` +
        `   🆔 LID: ${lid}\n` +
        `   📊 الأجهزة: ${item.count}\n\n`;
    }
  }

  if (failed) {
    report += `\n⚠️ تعذر فحص: ${failed} عضوًا.`;
  }

  const mentions = multiple
    .map(item => getMentionJid(item.identifiers))
    .filter(Boolean);

  return conn.reply(
    m.chat,
    report,
    m,
    { mentions: [...new Set(mentions)] }
  );
}

async function scanOneMember(m, conn, args) {
  const context = getContext(m);
  const rawTarget =
    context.mentionedJid?.[0] ||
    context.participant ||
    args[0] ||
    '';

  if (!rawTarget) {
    return m.reply(
      `الاستخدام:\n\n` +
      `.فحص all\n` +
      `.فحص 212xxxxxxxxx\n` +
      `أو اعمل ردًا على رسالة العضو ثم اكتب .فحص`
    );
  }

  const metadata = await getGroupMetadata(conn, m.chat);
  const participants = metadata?.participants || [];
  const rawDigits = cleanDigits(rawTarget);

  let participant = participants.find(item => {
    const identifiers = getIdentifiers(item);

    return identifiers.lidDigits === rawDigits ||
      identifiers.phoneDigits === rawDigits ||
      cleanDigits(item.id) === rawDigits;
  });

  if (!participant) {
    participant = {
      id: rawTarget,
      lid: isLid(rawTarget) ? rawTarget : undefined,
      phoneNumber: isPhoneJid(rawTarget) ? rawTarget : undefined
    };
  }

  const identifiers = getIdentifiers(participant);
  const result = await getDeviceCountByLid(
    conn,
    identifiers
  );

  if (!result) {
    return m.reply(
      '⚠️ تعذر فحص الأجهزة بهذا الـLID أو أن Baileys لا يدعم getUSyncDevices.'
    );
  }

  const phone = getVisibleNumber(identifiers);
  const mention = getMentionJid(identifiers);
  const status = result.count > 1
    ? '⚠️ حساب مرتبط بأجهزة متعددة.'
    : '✅ جهاز أساسي فقط.';

  return conn.reply(
    m.chat,
    `📱 *نتيجة فحص العضو*\n\n` +
    `🔢 الرقم: ${phone}\n` +
    `🆔 LID: ${identifiers.lidDigits || 'غير متاح'}\n` +
    `📊 الأجهزة: ${result.count}\n` +
    `${status}`,
    m,
    { mentions: mention ? [mention] : [] }
  );
}

const handler = async (m, { conn, args }) => {
  if (!m.isGroup) {
    return m.reply('❌ هذا الأمر يعمل داخل المجموعات فقط.');
  }

  if (String(args[0] || '').toLowerCase() === 'all') {
    return scanAllMembers(m, conn);
  }

  return scanOneMember(m, conn, args);
};

handler.help = [
  'فحص',
  'فحص all',
  'فحص رقم أو LID'
];
handler.tags = ['group'];
handler.command = /^(فحص|checkcd)$/i;
handler.group = true;
handler.botAdmin = false;

export default handler;
