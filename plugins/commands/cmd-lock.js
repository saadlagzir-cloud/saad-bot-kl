let handler = async (m, { command }) => {
	if (!m.quoted) throw 'رد على الستيكر!';
	if (!m.quoted.fileSha256) throw 'ما فيه SHA256 hash، رد على ستيكر';
	let sticker = db.data.sticker;
	let hash = m.quoted.fileSha256;
	if (!(hash in sticker)) throw 'هذا الستيكر مو مربوط بأمر في الداتابيس';
	sticker[hash].locked = !/^un/i.test(command);
	m.reply(sticker[hash].locked ? 'تم القفل 🔒' : 'تم الفتح 🔓');
};
handler.help = ['un', ''].map((v) => v + 'lockcmd');
handler.tags = ['database'];
handler.command = /^(un)?lockcmd$/i;

export default handler;