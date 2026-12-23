const handler = async (m, { conn }) => {
  const target = m.mentionedJid?.[0] || m.quoted?.sender;
  if (!target) return m.reply(`تاق الشخص`);

  await conn.groupParticipantsUpdate(m.chat, [target], "promote");
  await conn.sendMessage(m.chat, {
    text: `تمت ترقية @${target.split("@")[0]}`,
    mentions: [target],
  });
};

handler.command = ['رفع'];
handler.help = ['رفع'];
handler.tags = ['group'];
handler.group = true;
handler.botAdmin = true;

export default handler;