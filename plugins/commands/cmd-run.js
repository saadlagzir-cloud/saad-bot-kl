export async function before(m, { conn }) {
	if (m.isBaileys || m.fromMe) return;
	let msg = m.message;
	let st = msg?.stickerMessage || msg?.ephemeralMessage?.message?.stickerMessage || msg?.viewOnceMessage?.message?.stickerMessage;
	if (!st) return;

	let raw = st.fileSha256;
	if (!raw) return;
	let hash = Buffer.from(raw).toString(); // نفس طريقة المفتاح في setcmd
	let table = global.db.data.sticker || {};
	let entry = table[hash];
	if (!entry || !entry.text) return;

	let cmdText = entry.text;
	let prefix = (global.prefix instanceof RegExp ? null : global.prefix) || '.';
	if (!/^[^\w\s]/.test(cmdText)) cmdText = (Array.isArray(prefix) ? prefix[0] : String(prefix)) + cmdText;

	// نعيد إرسال الرسالة كأنها نص أمر عادي
	let fake = await import('@whiskeysockets/baileys').then(b => (b.generateWAMessage || b.default?.generateWAMessage)(
		m.chat,
		{ text: cmdText, mentions: entry.mentionedJid || [] },
		{ userJid: conn.user.id, quoted: m.quoted?.fakeObj }
	));
	fake.key.fromMe = m.key.fromMe;
	fake.key.id = m.key.id;
	fake.pushName = m.pushName;
	if (m.isGroup) fake.key.participant = fake.participant = m.sender;

	conn.ev.emit('messages.upsert', {
		messages: [fake],
		type: 'append',
	});
	return true;
}