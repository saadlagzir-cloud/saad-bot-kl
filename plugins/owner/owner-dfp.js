import path from 'path';
import fs from 'fs';

let handler = async (m, { usedPrefix, command, __dirname, args, conn }) => {
	let names = Object.keys(plugins).map((v) => v.replace(/\.js$/, ''));
	if (!args[0]) throw `الاستخدام:\n${usedPrefix + command} <اسم الملف>\n\nمثال:\n${usedPrefix + command} info`;

	let name = args[0].replace(/\.js$/i, '');
	if (!names.includes(name)) {
		return m.reply(`*🗃️ ما لقيته!*\n\n${names.map((v) => '• ' + v).join('\n')}`);
	}

	const dir = path.join(__dirname, '../plugins');
	const file = global.pluginPaths?.[name + '.js'] || path.join(dir, name + '.js');
	if (!fs.existsSync(file)) return m.reply('الملف مو موجود في المجلد');

	// نسخة احتياطية قبل الحذف
	const trash = path.join(dir, '../plugins_trash');
	fs.mkdirSync(trash, { recursive: true });
	fs.copyFileSync(file, path.join(trash, `${name}_${Date.now()}.js`));

	fs.unlinkSync(file);
	conn.reply(m.chat, `تم حذف "plugins/${name}.js" ✅\n(نسخة احتياطية في plugins_trash)`, m);
};
handler.help = ['dfp <name>'];
handler.tags = ['owner'];
handler.command = /^(dfp)$/i;

export default handler;