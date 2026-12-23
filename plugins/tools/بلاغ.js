// plugins/report.js
// 𝐒𝚨𝚨𝐃 - الإبلاغ المتعدد عن البروفايل 📢

let handler = async (m, { conn, usedPrefix, text, command }) => {
  try {
    // ── تحديد المستهدف ──
    let targetLid = null;
    let targetName = null;
    let reportCount = 5;      // العدد الافتراضي
    let delaySeconds = 3;     // الوقت الافتراضي بين كل بلاغ (ثواني)

    // 1️⃣ من منشن
    const mentioned = m.mentionedJid?.[0];
    if (mentioned) {
      targetLid = mentioned;
      targetName = mentioned.split('@')[0];
    }

    // 2️⃣ من رد على رسالة
    if (!targetLid && m.quoted?.sender) {
      targetLid = m.quoted.sender;
      targetName = m.quoted.sender.split('@')[0];
    }

    // 3️⃣ من نص (رقم أو lid)
    if (!targetLid && text) {
      const parts = text.trim().split(/\s+/);
      const rawTarget = parts[0];
      if (rawTarget) {
        if (rawTarget.includes('@lid')) {
          targetLid = rawTarget;
          targetName = rawTarget.split('@')[0];
        } else {
          const cleanNumber = rawTarget.replace(/[^0-9]/g, '');
          if (cleanNumber.length >= 10) {
            targetLid = `${cleanNumber}@lid`;
            targetName = cleanNumber;
          }
        }
      }
      // قراءة العدد والوقت إن وُجدا
      if (parts[1] && !isNaN(parseInt(parts[1]))) reportCount = parseInt(parts[1]);
      if (parts[2] && !isNaN(parseInt(parts[2]))) delaySeconds = parseInt(parts[2]);
    }

    // ── التحقق من وجود المستهدف ──
    if (!targetLid) {
      return conn.reply(m.chat,
        `📢 *الإبلاغ المتعدد*  ──  𝐒𝚨𝚨𝐃\n\n` +
        `┌─  ✦  الاستخدام:\n` +
        `│    \`${usedPrefix}بلاغ @منشن [عدد] [وقت]\`\n` +
        `│    \`${usedPrefix}بلاغ 212XXXXXXXX [عدد] [وقت]\`\n` +
        `│    أو رد على رسالة + \`${usedPrefix}بلاغ [عدد] [وقت]\`\n` +
        `│\n` +
        `├─  ✦  مثال:\n` +
        `│    \`${usedPrefix}بلاغ @شخص 10 3\`\n` +
        `│    10 = عدد البلاغات\n` +
        `│    3  = وقت بين كل بلاغ (ثواني)\n` +
        `│\n` +
        `├─  ✦  القيم الافتراضية:\n` +
        `│    5 بلاغات / 3 ثواني\n` +
        `│\n` +
        `└─  ✦  𝐒𝚨𝚨𝐃  ✦`, m);
    }

    // ── حدود الحماية ──
    if (reportCount > 50) reportCount = 50;
    if (reportCount < 1) reportCount = 1;
    if (delaySeconds < 1) delaySeconds = 1;
    if (delaySeconds > 60) delaySeconds = 60;

    // ── تحويل JID إلى LID إذا لزم ──
    if (!targetLid.includes('@lid')) {
      try {
        const [info] = await conn.onWhatsApp(targetLid);
        if (info?.lid) {
          targetLid = info.lid;
        }
      } catch (e) {
        console.error('❌ فشل تحويل JID إلى LID:', e.message);
      }
    }

    // ── إرسال تفاعل بدء ──
    await conn.sendMessage(m.chat, {
      react: { text: '⏳', key: m.key }
    }).catch(() => {});

    // ── رسالة البدء ──
    await conn.sendMessage(m.chat, {
      text: `📢 *جاري الإبلاغ*  ──  𝐒𝚨𝚨𝐃\n\n` +
            `┌─  ✦  المستهدف: *${targetName}*\n` +
            `├─  ✦  عدد البلاغات: ${reportCount}\n` +
            `├─  ✦  الوقت بينهم: ${delaySeconds} ثانية\n` +
            `├─  ✦  الوقت المتوقع: ${reportCount * delaySeconds} ثانية\n` +
            `│\n` +
            `└─  ✦  جاري التنفيذ... ⏳`
    }, { quoted: m });

    // ── تنفيذ البلاغات ──
    let successCount = 0;
    let failCount = 0;

    for (let i = 1; i <= reportCount; i++) {
      try {
        await conn.query({
          tag: 'iq',
          attrs: {
            id: conn.generateMessageTag(),
            type: 'set',
            to: 's.whatsapp.net',
            xmlns: 'spam'
          },
          content: [
            {
              tag: 'spam_list',
              attrs: {
                jid: targetLid,
                spam_flow: 'account_info_report'
              }
            }
          ]
        });
        successCount++;
        console.log(`📢 بلاغ ${i}/${reportCount} → ${targetLid}`);

        // ── انتظار بين كل بلاغ ──
        if (i < reportCount) {
          await new Promise(resolve => setTimeout(resolve, delaySeconds * 1000));
        }

      } catch (err) {
        failCount++;
        console.error(`❌ فشل البلاغ ${i}:`, err.message);
        // انتظار أطول عند الخطأ
        await new Promise(resolve => setTimeout(resolve, 5000));
      }
    }

    // ── إرسال رسالة النجاح ──
    await conn.sendMessage(m.chat, {
      text: `✅ *تم الإبلاغ بنجاح*  ──  𝐒𝚨𝚨𝐃\n\n` +
            `┌─  ✦  المستهدف: *${targetName}*\n` +
            `├─  ✦  المعرف: \`${targetLid}\`\n` +
            `├─  ✦  عدد البلاغات: ${reportCount}\n` +
            `├─  ✦  الناجحة: ${successCount}\n` +
            `├─  ✦  الفاشلة: ${failCount}\n` +
            `├─  ✦  الوقت بينهم: ${delaySeconds} ثانية\n` +
            `├─  ✦  الوقت الكلي: ${reportCount * delaySeconds} ثانية\n` +
            `│\n` +
            `└─  ✦  𝐒𝚨𝚨𝐃  ✦`,
      mentions: [targetLid]
    }, { quoted: m });

    // ── إرسال تفاعل نجاح ──
    await conn.sendMessage(m.chat, {
      react: { text: '✅', key: m.key }
    }).catch(() => {});

  } catch (error) {
    console.error('❌ خطأ في الإبلاغ:', error);
    await conn.sendMessage(m.chat, {
      react: { text: '❌', key: m.key }
    }).catch(() => {});
    await conn.reply(m.chat,
      `❌ *فشل الإبلاغ*\n└─  ✦  ${error.message || 'خطأ غير معروف'}`, m);
  }
};

handler.help = ['بلاغ'];
handler.tags = ['tools'];
handler.command = /^(بلاغ|report|spam)$/i;

export default handler;