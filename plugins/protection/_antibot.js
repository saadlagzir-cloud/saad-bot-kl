// فحص أعضاء القروب: حسابات بزنس (أقرب شي لبوت) + سجل antibot السابق
// الأمر: .فحص-بوتات
// ملاحظة مهمة: واتساب ما يعطي علامة رسمية "بوت" للأرقام العادية.
// هذا البلقن يفحص (أ) الحسابات المسجلة Business، و(ب) أي رقم antibot ضبطه قبل بنفس القروب.
// ما يقدر يكتشف بوت عادي (Baileys) إلا لما يبعث رسالة فعلياً.

const handler = async (m, { conn }) => {
  if (!m.isGroup) return conn.reply(m.chat, '❌ هذا الأمر يعمل فقط داخل القروبات.', m)

  await conn.sendMessage(m.chat, { react: { text: '🔍', key: m.key } }).catch(() => {})

  const metadata = await conn.groupMetadata(m.chat)
  const participants = metadata.participants

  const businessAccounts = []
  const chat = global.db.data.chats[m.chat]
  const knownBots = chat?.detectedBots || []

  for (const p of participants) {
    try {
      const [info] = await conn.onWhatsApp(p.id)
      if (info?.isBusiness || info?.verifiedName) {
        businessAccounts.push({ jid: p.id, name: info.verifiedName || null })
      }
    } catch {}
    await new Promise((r) => setTimeout(r, 300)) // نتجنب rate-limit من واتساب
  }

  const lines = []
  lines.push(`🔍 *فحص أعضاء القروب*`)
  lines.push(`👥 إجمالي الأعضاء: ${participants.length}`)
  lines.push('')

  if (businessAccounts.length) {
    lines.push(`🏢 *حسابات بزنس (${businessAccounts.length}):*`)
    businessAccounts.forEach((b) => lines.push(`• @${b.jid.split('@')[0]}${b.name ? ' — ' + b.name : ''}`))
  } else {
    lines.push('🏢 ما فيه حسابات بزنس بالقروب')
  }

  lines.push('')
  if (knownBots.length) {
    lines.push(`🚨 *أرقام ضبطها antibot سابقاً (${knownBots.length}):*`)
    knownBots.forEach((n) => lines.push(`• @${n}`))
  } else {
    lines.push('🚨 ما فيه سجل antibot سابق بهذا القروب')
  }

  lines.push('')
  lines.push('⚠️ ملاحظة: بوت عادي ما ينكشف إلا وقت يرسل رسالة — شغّل antibot عشان يمسكه تلقائياً.')

  const mentions = [...businessAccounts.map((b) => b.jid), ...knownBots.map((n) => n + '@s.whatsapp.net')]
  return conn.sendMessage(m.chat, { text: lines.join('\n'), mentions }, { quoted: m })
}

handler.command = ['فحص-بوتات', 'فحص-القروب']
handler.help = ['فحص-بوتات']
handler.tags = ['protection']
handler.group = true
export default handler
