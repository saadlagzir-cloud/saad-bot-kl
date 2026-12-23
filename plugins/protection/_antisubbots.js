// مضاد البوتات — يكتشف بصمة رسائل بوتات ثانية (Baileys وغيرها) ويطردها تلقائياً
// الأوامر: .antibot تشغيل  |  .antibot ايقاف  |  .antibot
// يحل محل plugins/protection/_antibot.js القديم — احذفه بعد ما تركب هذا عشان ما يتكرر الطرد

const ON_WORDS = ['تشغيل', 'اون', 'on']
const OFF_WORDS = ['قفل', 'ايقاف', 'إيقاف', 'اوف', 'off']

// بصمات بداية الـ id حسب نوع مكتبة الاتصال المستخدمة
function detectBotType(msgId) {
  if (!msgId) return false
  if (msgId.startsWith('3EB0') && msgId.length < 25) return 'Baileys'
  if (msgId.startsWith('BAE5') && msgId.length === 16) return 'Baileys v2'
  if (msgId.startsWith('B24E') && msgId.length === 20) return 'Baileys v3'
  if (msgId.startsWith('8SCO') && msgId.length === 20) return 'Baileys v4'
  if (msgId.startsWith('NJX-')) return 'NJX Bot'
  return false
}

const recentlyKicked = new Set()

// ───────── الاكتشاف والطرد (يشتغل قبل أي بلقن ثاني) ─────────
export async function before(m, { conn, isOwner, isROwner, isAdmin, isBotAdmin }) {
  if (!m.isGroup || m.fromMe) return

  const chat = global.db.data.chats[m.chat]
  if (!chat?.antiBot) return

  // ما نطرد الأونر ولا الأدمنية ولا نفسنا
  if (isOwner || isROwner || isAdmin) return

  const botType = detectBotType(m.key?.id || m.id || '')
  if (!botType) return

  const senderNumber = m.sender.split('@')[0]
  const memberKey = `${m.chat}:${senderNumber}`
  if (recentlyKicked.has(memberKey)) return
  recentlyKicked.add(memberKey)
  setTimeout(() => recentlyKicked.delete(memberKey), 120_000)

  try {
    chat.detectedBots ||= []
    if (!chat.detectedBots.includes(senderNumber)) chat.detectedBots.push(senderNumber)

    await conn.sendMessage(m.chat, {
      text: `🚨 *تم اكتشاف بوت!*\n👤 *الرقم:* ${senderNumber}\n🔍 *النوع:* ${botType}`,
      mentions: [m.sender]
    })

    if (isBotAdmin) {
      await conn.groupParticipantsUpdate(m.chat, [m.sender], 'remove')
      await conn.sendMessage(m.chat, { text: `✅ *تم طرد البوت بنجاح!*\n📞 الرقم: ${senderNumber}` })
    } else {
      await conn.sendMessage(m.chat, { text: `⚠️ *لازم تسوي البوت أدمن عشان يقدر يطرد!*` })
    }
  } catch (e) {
    console.error('[antibot]', e)
  }
}

// ───────── تفعيل/تعطيل لكل قروب على حدة ─────────
const handler = async (m, { conn, text }) => {
  const chat = global.db.data.chats[m.chat]
  const action = (text || '').trim().toLowerCase()

  if (!m.isGroup) return conn.reply(m.chat, '❌ هذا الأمر يعمل فقط داخل القروبات.', m)

  if (ON_WORDS.includes(action)) {
    if (chat.antiBot) return conn.reply(m.chat, '🛡️ مضاد البوتات مفعل بالفعل!', m)
    chat.antiBot = true
    return conn.reply(m.chat, '✅ تم تفعيل مضاد البوتات! أي بوت ثاني يكتب في القروب يتطرد تلقائياً.', m)
  }
  if (OFF_WORDS.includes(action)) {
    if (!chat.antiBot) return conn.reply(m.chat, '❌ مضاد البوتات معطل بالفعل!', m)
    chat.antiBot = false
    return conn.reply(m.chat, '⛔ تم تعطيل مضاد البوتات.', m)
  }
  return conn.reply(m.chat, `🛡️ *مضاد البوتات*\nالحالة: ${chat.antiBot ? '🟢 مفعل' : '🔴 معطل'}\n\nللتفعيل: .antibot تشغيل\nللتعطيل: .antibot ايقاف`, m)
}

handler.command = ['antibot']
handler.help = ['antibot <تشغيل/ايقاف>']
handler.tags = ['protection']
handler.group = true
export default handler
