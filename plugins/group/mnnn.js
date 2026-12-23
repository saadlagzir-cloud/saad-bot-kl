import { downloadContentFromMessage } from '@whiskeysockets/baileys'

const handler = async (m, { conn }) => {
  try {
    if (!m.chat.endsWith('@g.us')) {
      return m.reply('❌ هذا الأمر يعمل داخل القروبات فقط.')
    }

    const context = m.message?.extendedTextMessage?.contextInfo
    const quotedMessage = context?.quotedMessage

    if (!quotedMessage) {
      return m.reply('⚠️ ردّ على الرسالة ثم اكتب .مخفي')
    }

    const metadata = await conn.groupMetadata(m.chat)
    const mentions = metadata.participants.map(member => member.id)
    const type = Object.keys(quotedMessage)[0]

    if (type === 'conversation' || type === 'extendedTextMessage') {
      const text = type === 'conversation'
        ? quotedMessage.conversation
        : quotedMessage.extendedTextMessage?.text || ''

      return await conn.sendMessage(m.chat, {
        text,
        mentions
      }, { quoted: m })
    }

    const mediaTypes = {
      imageMessage: 'image',
      videoMessage: 'video',
      audioMessage: 'audio',
      documentMessage: 'document',
      stickerMessage: 'sticker'
    }

    const mediaType = mediaTypes[type]
    if (!mediaType) {
      return m.reply('❌ نوع هذه الرسالة غير مدعوم.')
    }

    const mediaMessage = quotedMessage[type]
    const stream = await downloadContentFromMessage(mediaMessage, mediaType)
    const chunks = []

    for await (const chunk of stream) {
      chunks.push(chunk)
    }

    const buffer = Buffer.concat(chunks)
    const content = {
      [mediaType]: buffer,
      mentions
    }

    if (mediaMessage.caption) content.caption = mediaMessage.caption
    if (mediaMessage.mimetype) content.mimetype = mediaMessage.mimetype
    if (mediaMessage.fileName) content.fileName = mediaMessage.fileName
    if (mediaMessage.ptt) content.ptt = true

    await conn.sendMessage(m.chat, content, { quoted: m })
  } catch (error) {
    console.error('Hidden message error:', error)
    m.reply(`❌ حدث خطأ:\n${error.message || error}`)
  }
}

handler.command = ['مخفي']
handler.help = ['مخفي']
handler.tags = ['group']

export default handler
