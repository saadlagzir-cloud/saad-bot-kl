import { exec } from 'child_process'
import fs from 'fs'
import path from 'path'
import crypto from 'crypto'

let handler = async (m, { conn }) => {
  // نمسك فيديو: رد أو آخر فيديو
  let q = m.quoted
  if (!q) {
    let msgs = m.messages?.filter(v => /video/.test(v.mtype))
    q = msgs?.pop()
  }

  if (!q || !/video/.test(q.mtype))
    throw 'فين الفيديو؟ الصوت ما يطلع من الخيال'

  const tmp = './tmp'
  if (!fs.existsSync(tmp)) fs.mkdirSync(tmp)

  const id = crypto.randomBytes(6).toString('hex')
  const videoPath = path.join(tmp, `${id}.mp4`)
  const audioPath = path.join(tmp, `${id}.ogg`)

  const buffer = await q.download()
  fs.writeFileSync(videoPath, buffer)

  exec(
    `ffmpeg -i "${videoPath}" -vn -ac 1 -ar 48000 -c:a libopus -b:a 64k -f ogg -y "${audioPath}"`,
    async (err) => {
      if (err) throw 'ffmpeg قرر ينتحر'

      await conn.sendMessage(
        m.chat,
        {
          audio: fs.readFileSync(audioPath),
          mimetype: 'audio/ogg; codecs=opus',
          ptt: true
        },
        { quoted: m }
      )

      fs.unlinkSync(videoPath)
      fs.unlinkSync(audioPath)
    }
  )
}

handler.command = [
  'لفويس',
  'لصوت',
  'فويس',
  'صوت',
'voice'
]
export default handler