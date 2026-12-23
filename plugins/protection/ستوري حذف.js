// يحذف أي حالة قروب (group status) تنزل بالقروب — حتى من الأدمنية
// التفعيل: .حالة-محمية تشغيل  |  .حالة-محمية ايقاف  |  .حالة-محمية

const ON_WORDS = ['تشغيل', 'اون', 'on']
const OFF_WORDS = ['قفل', 'ايقاف', 'إيقاف', 'اوف', 'off']

export async function before(m, { conn, isBotAdmin }) {
  if (m.fromMe || !m.isGroup) return

  const isStatus = !!(
    m.message?.groupStatusMessageV2 ||
    m.message?.protocolMessage?.editedMessage?.groupStatusMessageV2
  )
  if (!isStatus) return

  const chat = global.db.data.chats[m.chat]
  if (!chat?.antiStatus) return

  if (!isBotAdmin) return     // ما يقدر يحذف إذا مو أدمن

  try {
    await conn.sendMessage(m.chat, { delete: m.key })
  } catch (error) {
    console.error('خطأ في حذف الحالة:', error)
  }
}

const handler = async (m, { conn, text }) => {
  const chat = global.db.data.chats[m.chat]
  const action = (text || '').trim().toLowerCase()

  if (!m.isGroup) return conn.reply(m.chat, '❌ هذا الأمر يعمل فقط داخل القروبات.', m)

  if (ON_WORDS.includes(action)) {
    if (chat.antiStatus) return conn.reply(m.chat, '🛡️ حماية الحالات مفعلة بالفعل!', m)
    chat.antiStatus = true
    return conn.reply(m.chat, '✅ تم التفعيل — أي حالة تنزل بالقروب تتحذف تلقائياً (حتى من الأدمنية).', m)
  }
  if (OFF_WORDS.includes(action)) {
    if (!chat.antiStatus) return conn.reply(m.chat, '❌ حماية الحالات معطلة بالفعل!', m)
    chat.antiStatus = false
    return conn.reply(m.chat, '⛔ تم التعطيل — الكل يقدر ينزل حالات.', m)
  }
  return conn.reply(m.chat, `🛡️ *حماية حالات القروب*\nالحالة: ${chat.antiStatus ? '🟢 مفعلة' : '🔴 معطلة'}\n\nللتفعيل: .حالة-محمية تشغيل\nللتعطيل: .حالة-محمية ايقاف`, m)
}

handler.command = ['حالة-محمية']
handler.help = ['حالة-محمية <تشغيل/ايقاف>']
handler.tags = ['protection']
handler.group = true
export default handler
