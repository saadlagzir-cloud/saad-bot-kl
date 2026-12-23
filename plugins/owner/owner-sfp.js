import fs from 'fs';
import path from 'path';

let handler = async (m, { text, usedPrefix, command }) => {
	if (!text) throw `الاستخدام:\n${usedPrefix + command} <اسم الملف>\n\nمثال:\n${usedPrefix + command} my-command\n\n(رد على رسالة فيها الكود)`;
	if (!m.quoted?.text) throw 'رد على الرسالة اللي فيها الكود!';

	let name = text.trim().replace(/\.js$/i, '');
	if (!/^[\w\-\u0600-\u06FF]+$/.test(name)) throw 'اسم الملف غلط، استخدم حروف وأرقام وشرطات فقط (بدون / أو ..)';

	let file = global.pluginPaths?.[name + '.js'] || path.join('./plugins', name + '.js');
	let existed = fs.existsSync(file);
	fs.writeFileSync(file, m.quoted.text);
	m.reply(`${existed ? 'تم استبدال' : 'تم حفظ'} الملف في ${file} ✅`);
};
handler.help = ['sfp <name>'];
handler.tags = ['owner'];
handler.command = /^sfp$/i;
export default handler;