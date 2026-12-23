let handler = async (m, { text, usedPrefix, command }) => {
	if (!m.quoted) throw `رد على ستيكر بالأمر *${usedPrefix + command}*`;
	if (!m.quoted.fileSha256) throw 'ما فيه SHA256 hash، رد على ستيكر';
	if (!text) throw `الاستخدام:\n${usedPrefix + command} <نص الأمر>\n\nمثال:\n${usedPrefix + command} .menu`;
	global.db.data.sticker = global.db.data.sticker || {};
	let sticker = global.db.data.sticker;
	let hash = m.quoted.fileSha256;
	if (sticker[hash] && sticker[hash].locked) throw 'ما عندك صلاحية تعدّل أمر هذا الستيكر';
	sticker[hash] = {
		text,
		mentionedJid: m.mentionedJid || [],
		creator: m.sender,
		at: Date.now(),
		locked: false,
	};
	m.reply('تم ربط الستيكر بالأمر ✅');
};

handler.help = ['setcmd <نص>'];
handler.tags = ['database'];
handler.command = ['setcmd'];

export default handler;