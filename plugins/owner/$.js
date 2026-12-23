import cp, { exec as _exec } from 'child_process'
import { promisify } from 'util'

const exec = promisify(_exec).bind(cp)

const handler = async (m, { conn, text, isElite }) => {
  if (!isElite) return
  if (global.conn.user.jid !== conn.user.jid) return
  if (!text?.trim()) return m.reply('❌ اكتب أمرًا مسموحًا بعد الرمز $')

  const input = text.trim()
  const allowedCommands = [
    'pwd',
    'ls',
    'ls -la',
    'df -h',
    'du -sh .',
    'uptime',
    'node --version',
    'npm --version',
    'mkdir -p tmp'
  ]

  if (!allowedCommands.includes(input)) {
    return m.reply(`❌ هذا الأمر غير مسموح.

الأوامر المسموحة:
${allowedCommands.map(cmd => `• $ ${cmd}`).join('\n')}`)
  }

  await m.reply(`╮──══─┈•⤣🖤⤤•┈─══─╭
> | *◠ ⿻ جاري التنفيذ*
╯──══─┈•⤣🖤⤤•┈─══─╰
> 𝐒𝐀𝐀𝐃 𝐁𝐎𝐓`)

  try {
    const { stdout, stderr } = await exec(input, { timeout: 15000 })
    if (stdout?.trim()) await m.reply(stdout.trim())
    if (stderr?.trim()) await m.reply(stderr.trim())
  } catch (error) {
    await m.reply(error?.stderr?.trim() || error?.message || '❌ حدث خطأ أثناء التنفيذ')
  }
}

handler.customPrefix = /^\$/
handler.command = /(?:)/i

export default handler
