import fs from 'fs'
import path from 'path'

const file = path.join(process.cwd(), 'data', 'botmode.json')
const load = () => { try { return JSON.parse(fs.readFileSync(file, 'utf8')) } catch { return {} } }
const save = () => {
  fs.mkdirSync(path.dirname(file), { recursive: true })
  fs.writeFileSync(file, JSON.stringify({ mode: global.botMode, offChats: global.botOffChats }, null, 2))
}

const saved = load()
global.botMode = saved.mode || 'on'
global.botOffChats = saved.offChats || []

const NAMES = { on: '🟢 شغال للجميع', off: '🔴 متوقف (للمطورين فقط)', private: '👤 الخاص فقط', groups: '👥 الجروبات فقط' }

let handler = async (m, { args, usedPrefix, command }) => {
  const a = args[0]
  const status = () =>
    `🤖 *حالة البوت*\n\nالوضع العام: ${NAMES[global.botMode]}\nجروبات/شاتات موقوفة: ${global.botOffChats.length}`

  if (!a) return m.reply(
`${status()}

${usedPrefix + command} تشغيل  ← يرد على الكل
${usedPrefix + command} ايقاف  ← يرد عليك أنت فقط
${usedPrefix + command} خاص  ← يرد في الخاص فقط
${usedPrefix + command} جروبات  ← يرد في الجروبات فقط
${usedPrefix + command} هنا ايقاف  ← يوقف هذا الشات فقط
${usedPrefix + command} هنا تشغيل  ← يرجعه`)

  const map = { 'تشغيل': 'on', 'ايقاف': 'off', 'إيقاف': 'off', 'خاص': 'private', 'جروبات': 'groups' }

  if (a === 'هنا') {
    const b = args[1]
    if (b === 'ايقاف' || b === 'إيقاف') {
      if (!global.botOffChats.includes(m.chat)) global.botOffChats.push(m.chat)
      save(); return m.reply('🔴 تم إيقاف البوت في هذا الشات (أنت تظل تقدر تستخدمه)')
    }
    if (b === 'تشغيل') {
      global.botOffChats = global.botOffChats.filter(c => c !== m.chat)
      save(); return m.reply('🟢 تم تشغيل البوت في هذا الشات')
    }
    return m.reply(`اكتب: ${usedPrefix + command} هنا تشغيل / ايقاف`)
  }

  if (!map[a]) return m.reply(`❌ خيار غلط. اكتب ${usedPrefix + command} للمساعدة`)
  global.botMode = map[a]
  save()
  return m.reply(`✅ ${NAMES[global.botMode]}`)
}

handler.help = ['بوت']
handler.tags = ['owner']
handler.command = /^(بوت|botmode)$/i
export default handler
