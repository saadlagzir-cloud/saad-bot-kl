let handler = async (m, { conn, usedPrefix, command, text }) => {
  // التأكد من أن الأمر يُنفذ داخل مجموعة
  if (!m.isGroup) return m.reply('❌ هذا الأمر يعمل فقط داخل المجموعات!');

  // تحديد المستخدم المطلوب سحب المشرف منه
  let user = m.mentionedJid && m.mentionedJid[0] 
    ? m.mentionedJid[0] 
    : m.quoted 
    ? m.quoted.sender 
    : text 
    ? text.replace(/[^0-9]/g, '') + '@s.whatsapp.net' 
    : null;

  if (!user) return m.reply(`💡 يرجى عمل منشن للمشرف أو الرد على رسالته لسحب الإشراف منه.\nمثال: *${usedPrefix + command} @user*`);

  try {
    // تنزيل المستخدم من الإشراف
    await conn.groupParticipantsUpdate(m.chat, [user], 'demote');
    await m.reply(`✅ تم سحب الإشراف من @${user.split('@')[0]} بنجاح.`, null, { mentions: [user] });
  } catch (e) {
    console.error(e);
    m.reply('❌ حدث خطأ، التأكد من أن البوت يتوفر على صلاحيات المشرف!');
  }
};

handler.help = ['سحب'];
handler.tags = ['group'];
handler.command = /^(سحب|تنزيل|demote)$/i;

// اشتراط أن يكون منفذ الأمر مشرفاً وأن يكون البوت مشرفاً أيضاً
handler.botAdmin = true;

export default handler;
