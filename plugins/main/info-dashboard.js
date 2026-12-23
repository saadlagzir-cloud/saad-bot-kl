let handler = async (m, { conn }) => {
	let stats = Object.entries(db.data.stats || {})
		.map(([key, val]) => {
			let name = Array.isArray(plugins[key]?.help) ? plugins[key].help.join(' , ') : plugins[key]?.help || key;
			if (/exec/.test(name)) return;
			return { name, ...val };
		})
		.filter(Boolean)
		.sort((a, b) => b.total - a.total);

	if (!stats.length) return m.reply('ما فيه إحصائيات بعد');

	let text = '*📊 لوحة الإحصائيات*\n\n' + stats
		.slice(0, 20)
		.map(({ name, total, last, success, lastSuccess }, i) =>
			`*${i + 1}.* *${name}*\n • *الاستخدامات* : ${total}\n • *الناجحة* : ${success}\n • *آخر استخدام* : ${getTime(last)}\n • *آخر نجاح* : ${lastSuccess ? formatTime(lastSuccess) : '-'}`)
		.join('\n\n');

	m.reply(text);
};

handler.help = ['dashboard'];
handler.command = ['dashboard', 'dash'];
handler.tags = ['info'];
export default handler;

function formatTime(time) {
	const d = new Date(time);
	return `${d.getFullYear()}/${d.getMonth() + 1}/${d.getDate()}`;
}

function getTime(ms) {
	const diff = Date.now() - ms;
	const days = Math.trunc(diff / 86400000);
	const hours = Math.trunc(diff / 3600000) % 24;
	const minutes = Math.trunc(diff / 60000) % 60;
	if (days) return `قبل ${days} يوم`;
	if (hours) return `قبل ${hours} ساعة`;
	if (minutes) return `قبل ${minutes} دقيقة`;
	return 'قبل ثواني';
}