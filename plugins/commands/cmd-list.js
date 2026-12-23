let handler = async (m, { conn }) => {
	let stickers = global.db.data.sticker || {};
	let entries = Object.entries(stickers);
	if (!entries.length) return m.reply('ما فيه أوامر مربوطة بملصقات');

	let list = entries
		.map(([key, value], index) => `${index + 1}. ${value.locked ? '🔒 ' : ''}${key.slice(0, 12)}... : ${value.text}`)
		.join('\n');

	conn.reply(
		m.chat,
		`*قائمة أوامر الملصقات*\n\`\`\`\n${list}\n\`\`\``,
		m,
		{
			mentions: entries.flatMap(([, x]) => x.mentionedJid || []),
		}
	);
};

handler.help = ['listcmd'];
handler.tags = ['database'];
handler.command = ['listcmd'];

export default handler;