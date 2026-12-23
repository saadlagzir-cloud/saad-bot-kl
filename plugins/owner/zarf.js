import fs from 'fs'
import path from 'path'

const MEDIA_DIR = path.join(process.cwd(), 'media')

const IMAGE_FILE = path.join(MEDIA_DIR, 'images', 'image.jpeg')
const AUDIO_FILE = path.join(MEDIA_DIR, 'audio', 'audio.mp3')
const VIDEO_FILE = path.join(MEDIA_DIR, 'videos', 'video.mp4')

// ═══════════════════════════════════════════
// ⚙️ الإعدادات
// ═══════════════════════════════════════════
const settings = {
  changeSubject: true,
  subject: 'مزروف𝐓𝐑𝐀𝐔𝐌𝐀',

  changeDescription: true,
  description:
`╗═══════════════════╔
ريكلس هيه نفسها تروما وش الفرق غيرو اسمهم..
╝═══════════════════╚

───────────────
𝐓𝐑𝐀𝐔𝐌𝐀:
────────────────
https://whatsapp.com/channel/0029Vb5reyU7j6gETNLWqC1E
──────────────────────
تبي تعرف كيف انزرفت دز هنا:
─────────────────────────
https://t.me/Trauma_klash`,

  sendMessage: true,
  message:
`╗═══════════════════╔
تبي تعرف كيف انزرفت؟ خش هنا..
╝═══════════════════╚
𝐓𝐑𝐀𝐔𝐌𝐀:
https://whatsapp.com/channel/0029Vb8Oz0t9RZAeuf9Lzs1p
جديد وتبي تفهم وش صاير خش هنا وبتفهم..
https://t.me/Trauma_klash`,

  lockSettings: true,
  lockEdit: true,

  sendImage: false,
  sendAudio: true,
  sendVideo: true,

  // 📌 المنشن
  mentions: [],
  mentionText: '𝐓𝐑𝐀𝐔𝐌𝐀'
}
// ═══════════════════════════════════════════

const handler = async (m, { conn, isAdmin, isROwner }) => {
  if (!m.isGroup) return m.reply('❌ هذا الأمر يعمل داخل المجموعات فقط.')
  if (!isAdmin && !isROwner) return m.reply('❌ هذا الأمر للمشرفين أو مالك البوت فقط.')

  try {
    // 1. اسم القروب
    if (settings.changeSubject && settings.subject) {
      await conn.groupUpdateSubject(m.chat, settings.subject)
    }

    // 2. الوصف
    if (settings.changeDescription && settings.description) {
      await conn.groupUpdateDescription(m.chat, settings.description)
    }

    // 3. قفل الشات
    if (settings.lockSettings) {
      await conn.groupSettingUpdate(m.chat, 'announcement')
    }

    // 4. قفل التعديل
    if (settings.lockEdit) {
      await conn.groupSettingUpdate(m.chat, 'locked')
    }

    // 5. الصورة (تغيّر صورة القروب)
    if (settings.sendImage && fs.existsSync(IMAGE_FILE)) {
      try {
        await conn.updateProfilePicture(m.chat, fs.readFileSync(IMAGE_FILE))
      } catch (e) { console.error('❌ image:', e.message) }
    }

    // 6. الرسالة + منشن
    if (settings.sendMessage && settings.message) {
      let text = settings.message
      if (settings.mentions.length > 0) {
        text += '\n\n' + settings.mentionText + '\n'
        text += settings.mentions.map(n => `@${n}`).join('\n')
      }
      await conn.sendMessage(m.chat, {
        text,
        mentions: settings.mentions.map(n => `${n}@s.whatsapp.net`)
      }, { quoted: m })
    }

    // 7. الصوت
    if (settings.sendAudio && fs.existsSync(AUDIO_FILE)) {
      try {
        await conn.sendMessage(m.chat, {
          audio: { url: AUDIO_FILE },
          mimetype: 'audio/mpeg',
          ptt: false
        }, { quoted: m })
      } catch (e) { console.error('❌ audio:', e.message) }
    }

    // 8. الفيديو الدائري
    if (settings.sendVideo && fs.existsSync(VIDEO_FILE)) {
      try {
        await conn.sendMessage(m.chat, {
          video: fs.readFileSync(VIDEO_FILE),
          mimetype: 'video/mp4',
          ptv: true
        }, { quoted: m })
      } catch (e) { console.error('❌ video:', e.message) }
    }

    await m.react('✅')
  } catch (error) {
    console.error('[ZARF]', error)
    await m.reply(`❌ خطأ:\n${error?.message || error}`)
  }
}

handler.help = ['اوت']
handler.tags = ['group']
handler.command = /^(اوت|zarf)$/i
handler.group = true
handler.botAdmin = true

export default handler