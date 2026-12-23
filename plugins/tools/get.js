import axios from 'axios'

const handler = async (m, { conn, text, usedPrefix, command }) => {
  if (!text) {
    return m.reply(
      `╮──══─┈•⤣⚡⤤•┈─══─╭
> *حـط الرابـط بـعـد الأمـر 🖤*
*مثـال:* ${usedPrefix + command} https://api.example.com
╯──══─┈•⤣⚡⤤•┈─══─╰
> | *𝐒𝐀𝐀𝐃 𝐁𝐎𝐓*`
    )
  }

  const url = text.startsWith('http') ? text : `https://${text}`

  try {
    await m.react('⏳')

    const waitingMsg = await conn.sendMessage(
      m.chat,
      {
        text: `╮──══─┈•⤣⚡⤤•┈─══─╭
> | *◠ ⿻ جـاري فـحـص وجـلـب الـبـيـانات... 🧸*
╯──══─┈•⤣⚡⤤•┈─══─╰
> | *𝐒𝐀𝐀𝐃 𝐁𝐎𝐓*`
      },
      { quoted: m }
    )

    const response = await axios.get(url, {
      timeout: 25000,
      responseType: 'arraybuffer',
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)'
      }
    })

    const contentType = response.headers['content-type'] || ''
    const buffer = Buffer.from(response.data)

    let filename = url.split('/').pop().split('?')[0] || 'file'

    if (!filename.includes('.')) {
      if (/image\/png/.test(contentType)) filename += '.png'
      else if (/image\/jpeg/.test(contentType)) filename += '.jpg'
      else if (/video\/mp4/.test(contentType)) filename += '.mp4'
      else if (/audio\/mpeg/.test(contentType)) filename += '.mp3'
      else if (/application\/json/.test(contentType)) filename += '.json'
      else if (/text\/html/.test(contentType)) filename += '.html'
      else filename += '.bin'
    }

    if (/image\//.test(contentType)) {
      await conn.sendMessage(
        m.chat,
        {
          image: buffer,
          caption: `📸 *تفضل الصورة*
> | *𝐒𝐀𝐀𝐃 𝐁𝐎𝐓*`
        },
        { quoted: m }
      )
    } else if (/video\//.test(contentType)) {
      await conn.sendMessage(
        m.chat,
        {
          video: buffer,
          caption: `🎥 *تفضل الفيديو يا أسطورة*
> | *𝐒𝐀𝐀𝐃 𝐁𝐎𝐓*`
        },
        { quoted: m }
      )
    } else if (/audio\//.test(contentType)) {
      await conn.sendMessage(
        m.chat,
        {
          audio: buffer,
          mimetype: contentType,
          caption: '🎵 𝐒𝐀𝐀𝐃 𝐁𝐎𝐓'
        },
        { quoted: m }
      )
    } else if (
      /text\/plain|application\/json|text\/javascript|application\/javascript|text\/html/.test(contentType)
    ) {
      let textContent = buffer.toString('utf-8')

      if (/json/.test(contentType)) {
        try {
          textContent = JSON.stringify(JSON.parse(textContent), null, 2)
        } catch {}
      }

      if (textContent.length > 4000) {
        await conn.sendMessage(
          m.chat,
          {
            document: buffer,
            fileName: filename,
            mimetype: contentType
          },
          { quoted: m }
        )
      } else {
        await conn.sendMessage(
          m.chat,
          {
            text: `\`\`\`${textContent}\`\`\``,
            mentions: [m.sender]
          },
          { quoted: m }
        )
      }
    } else {
      await conn.sendMessage(
        m.chat,
        {
          document: buffer,
          fileName: filename,
          mimetype: contentType || 'application/octet-stream'
        },
        { quoted: m }
      )
    }

    await conn.sendMessage(m.chat, { delete: waitingMsg.key })
    await m.react('✅')
  } catch (error) {
    console.error('Get command error:', error)
    await m.react('❌')
    await m.reply(`❌ *خـطـأ فـي جـلب الـرابـط:*
${error.message}

> | *𝐒𝐀𝐀𝐃 𝐁𝐎𝐓*`)
  }
}

handler.help = ['get']
handler.tags = ['tools']
handler.command = /^(get|api|fetch)$/i

export default handler
