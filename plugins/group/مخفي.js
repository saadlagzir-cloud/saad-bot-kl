const handler = async (m, { conn }) => {
  if (!m.quoted) {
    return m.reply('⚠️ ردّ على الرسالة التي تريد عمل منشن مخفي لصاحبها ثم اكتب: .مخفي')
  }

  const target = m.quoted.sender
  if (!target) {
    return m.reply('❌ لم أستطع تحديد صاحب الرسالة.')
  }

  await conn.sendMessage(
    m.chat,
    {
      text: '\u200e',
      mentions: [target]
    },
    { quoted: m }
  )
}

handler.command = ['مخفي']
handler.help = ['مخفي']
handler.tags = ['group']

export default handler
