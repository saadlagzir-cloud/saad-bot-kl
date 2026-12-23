let handler = async (m) => {
	let hash;
	if (m.quoted && m.quoted.fileSha256) hash = m.quoted.fileSha256;
	if (!hash) throw `ما فيه hash، رد على ستيكر`;
	let sticker = global.db.data.sticker;
	if (sticker[hash] && sticker[hash].locked) throw 'ما عندك صلاحية تحذف أمر هذا الستيكر';
	delete sticker[hash];
	m.reply(`تم بنجاح!`);
};

handler.help = ['delcmd'];
handler.tags = ['database'];
handler.command = ['delcmd'];

export default handler;