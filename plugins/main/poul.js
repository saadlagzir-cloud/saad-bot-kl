let handler = async (m, { conn }) => {
  try {
    await conn.sendMessage(m.chat, {
      poll: {
        name: 'Release preference',
        values: ['Stable', 'Beta'],
        selectableCount: 1,
        endDate: new Date(Date.now() + 28800000), // بعد 8 ساعات
        hideVoter: false,
        canAddOption: true
      }
    }, { quoted: m })

    await conn.sendMessage(m.chat, { react: { text: '✅', key: m.key } })
  } catch (e) {
    console.error('[POLL] error:', e)
    await m.reply('❌ ' + (e.message || e))
  }
}

handler.help = ['poll']
handler.tags = ['main']
handler.command = /^(poll|تصويت)$/i

export default handler