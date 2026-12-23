const groupLinkRegex = /(?:https?:\/\/)?chat\.whatsapp\.com\/([0-9A-Za-z]{20,24})/i;

const handler = () => {};

handler.before = async function (m, { conn, isAdmin, isBotAdmin }) {
  if ((m.isBaileys && m.fromMe) || m.fromMe || !m.isGroup) return true;

  const chat = global.db.data.chats[m.chat];
  if (!chat?.antiLink) return true;

  const text =
    (m.text || '') +
    (m.message?.extendedTextMessage?.text || '') +
    (m.message?.conversation || '') +
    (m.message?.imageMessage?.caption || '') +
    (m.message?.videoMessage?.caption || '');

  const detectedLink = text.match(groupLinkRegex);
  if (!detectedLink) return true;

  // الأدمن ما ينلمس
  if (isAdmin) return true;

  // لازم البوت أدمن عشان يقدر يحذف
  if (!isBotAdmin) return true;

  // السماح برابط المجموعة الحالية
  try {
    const inviteCode = await conn.groupInviteCode(m.chat);
    const ownGroupLink = `https://chat.whatsapp.com/${inviteCode}`;
    if (text.toLowerCase().includes(ownGroupLink.toLowerCase())) return true;
  } catch (error) {
    console.error('تعذر الحصول على رابط المجموعة:', error);
  }

  try {
    await conn.sendMessage(m.chat, { delete: m.key });
  } catch (error) {
    console.error('خطأ في حذف الرسالة:', error);
  }

  return true;
};

export default handler;
