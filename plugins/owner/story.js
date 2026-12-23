const handler = async (m, { conn, args, usedPrefix, command }) => {
  try {
    const colorNames = {
      red: 'FFFF0000', green: 'FF00FF00', blue: 'FF0000FF', black: 'FF000000',
      white: 'FFFFFFFF', yellow: 'FFFFFF00', orange: 'FFFFA500', pink: 'FFFF69B4',
      purple: 'FF800080', grey: 'FF808080', neon_green: 'FF39FF14', neon_blue: 'FF00FFFF',
      neon_pink: 'FFFF007F', neon_purple: 'FFBC13FE', neon_yellow: 'FFE7FE00', neon_red: 'FFFF3131',
      dark: 'FF121212', blood: 'FF880808', navy: 'FF000080', charcoal: 'FF36454F',
      midnight: 'FF191970', forest: 'FF0B6623', wine: 'FF722F37', chocolate: 'FF1B1212',
      gold: 'FFFFD700', silver: 'FFC0C0C0', platinum: 'FFE5E4E2', bronze: 'FFCD7F32',
      emerald: 'FF50C878', ruby: 'FFE0115F', sapphire: 'FF0F52BA', royal: 'FF4169E1',
      mint: 'FF98FB98', baby_blue: 'FF89CFF0', lavender: 'FFE6E6FA', peach: 'FFFFE5B4',
      salmon: 'FFFA8072', cream: 'FFFFFFD0', sky: 'FF87CEEB', rose: 'FFFF66CC',
      cyan: 'FF00FFFF', teal: 'FF008080', turquoise: 'FF40E0D0', indigo: 'FF4B0082',
      magenta: 'FFFF00FF', violet: 'FFEE82EE', crimson: 'FFDC143C', coral: 'FFFF7F50',
      khaki: 'FFF0E68C', tan: 'FFD2B48C', sienna: 'FFA0522D', olive: 'FF808000',
      plum: 'FF673147', apricot: 'FFFBCEB1', amber: 'FFFFBF00',
      wa_dark: 'FF075E54', wa_light: 'FF128C7E', wa_bg: 'FF0B141A'
    }

    const parseColor = (input, defaultColor) => {
      if (!input) return defaultColor

      const color = input.toLowerCase()
      if (colorNames[color]) return parseInt(colorNames[color], 16) >>> 0

      if (/^#?[0-9a-fA-F]{6,8}$/.test(input)) {
        let hex = input.replace('#', '').toUpperCase()
        if (hex.length === 6) hex = 'FF' + hex
        return parseInt(hex, 16) >>> 0
      }

      return defaultColor
    }

    const getQuotedText = (quoted) => {
      if (!quoted) return ''

      const unwrap = (message) => {
        if (!message || typeof message !== 'object') return message
        if (message.ephemeralMessage?.message) return unwrap(message.ephemeralMessage.message)
        if (message.viewOnceMessage?.message) return unwrap(message.viewOnceMessage.message)
        return message
      }

      const message = unwrap(quoted?.message || quoted?.msg?.message || quoted?.msg || quoted)
      const candidates = [
        quoted?.text,
        quoted?.caption,
        message?.conversation,
        message?.extendedTextMessage?.text
      ]

      return candidates.find(value => typeof value === 'string' && value.trim())?.trim() || ''
    }

    if (args[0] === 'colors' || args[0] === 'الوان') {
      let output = `🎨 جميع الألوان [${Object.keys(colorNames).length}]\n\n`

      Object.keys(colorNames).forEach((color, index) => {
        output += `• ${color} `
        if ((index + 1) % 3 === 0) output += '\n'
      })

      output += `\n\nمثال:\n${usedPrefix + command} white red hello\n${usedPrefix + command} #FFFFFF #FF0000 hello`
      return conn.reply(m.chat, output, m)
    }

    let quotedRaw = m.message?.extendedTextMessage?.contextInfo?.quotedMessage

    if (quotedRaw && (quotedRaw.viewOnceMessage || quotedRaw.viewOnceMessageV2)) {
      quotedRaw = quotedRaw.viewOnceMessage?.message || quotedRaw.viewOnceMessageV2?.message
    }

    const mediaTypes = ['imageMessage', 'videoMessage', 'audioMessage', 'stickerMessage']
    const quotedMediaType = quotedRaw
      ? Object.keys(quotedRaw).find(type => mediaTypes.includes(type))
      : null

    await conn.sendMessage(m.chat, {
      react: { text: '🛰️', key: m.key }
    })

    if (quotedMediaType) {
      const mediaPayload = {
        [quotedMediaType]: JSON.parse(JSON.stringify(quotedRaw[quotedMediaType]))
      }

      const customCaption = args.join(' ').trim()

      if (['imageMessage', 'videoMessage'].includes(quotedMediaType) && customCaption) {
        mediaPayload[quotedMediaType].caption = customCaption
      }

      mediaPayload[quotedMediaType].contextInfo = {
        ...(mediaPayload[quotedMediaType].contextInfo || {}),
        forwardingScore: 0,
        featureEligibilities: {
          canBeReshared: true,
          canReceiveMultiReact: true
        },
        statusSourceType: 4,
        statusAttributions: [{ type: 10 }],
        statusAudienceMetadata: { audienceType: 1 }
      }

      await conn.relayMessage(m.chat, {
        groupStatusMessageV2: {
          message: mediaPayload
        }
      }, { messageId: conn.generateMessageTag() })

      await conn.reply(m.chat, '✅ تم نشر الوسائط كحالة بنجاح\n> 𝐒𝐀𝐀𝐃 𝐁𝐎𝐓', m)
      return conn.sendMessage(m.chat, {
        react: { text: '✅', key: m.key }
      })
    }

    let textColor = parseColor(args[0], 0xFFFFFFFF)
    let backgroundColor = parseColor(args[1], parseInt('FF121212', 16) >>> 0)
    const statusText = args.slice(2).join(' ').trim() || getQuotedText(m.quoted)

    if (args.length === 2 && !statusText) {
      backgroundColor = parseColor(args[0], 0xFFFFFFFF)
      textColor = 0xFFFFFFFF
    }

    if (!statusText) {
      return conn.reply(
        m.chat,
        `❌ طريقة الاستخدام:\n${usedPrefix + command} white red Hello\n${usedPrefix + command} #FFFFFF #FF0000 Hello\nأو اعمل Reply على نص أو ميديا\n\n> 𝐒𝐀𝐀𝐃 𝐁𝐎𝐓`,
        m
      )
    }

    await conn.relayMessage(m.chat, {
      groupStatusMessageV2: {
        message: {
          extendedTextMessage: {
            text: statusText,
            textArgb: textColor,
            backgroundArgb: backgroundColor,
            font: 5,
            previewType: 0,
            contextInfo: {
              forwardingScore: 0,
              featureEligibilities: {
                canBeReshared: true,
                canReceiveMultiReact: true
              },
              statusSourceType: 4,
              statusAttributions: [{ type: 10 }],
              statusAudienceMetadata: { audienceType: 1 }
            },
            inviteLinkGroupTypeV2: 0
          }
        }
      }
    }, { messageId: conn.generateMessageTag() })

    await conn.reply(
      m.chat,
      `✅ تم النشر\n📝 لون النص: ${textColor.toString(16).toUpperCase()}\n🎨 لون الخلفية: ${backgroundColor.toString(16).toUpperCase()}\n\n> 𝐒𝐀𝐀𝐃 𝐁𝐎𝐓`,
      m
    )

    await conn.sendMessage(m.chat, {
      react: { text: '✅', key: m.key }
    })
  } catch (error) {
    console.error(error)
    await conn.reply(m.chat, `❌ ${error.message}\n\n> 𝐒𝐀𝐀𝐃 𝐁𝐎𝐓`, m)
  }
}

handler.command = ['حالة']
handler.tags = ['owner']
handler.help = ['حالة <لون_النص> <لون_الخلفية> <النص>']
export default handler
