// وضع مقيّد: البوت ما ينفذ أوامر إلا للنخبة (الحماية تبقى شغالة)
// الأوامر: .مقيد on  |  .مقيد off  |  .مقيد
// المنع نفسه يتم في src/core/handler.js عبر global.restrictedMode
import fs from 'fs'
import { join } from 'path'

const STATE_FILE = join(process.cwd(), 'data', 'restricted-mode.json')

function loadState() {
  try { return JSON.parse(fs.readFileSync(STATE_FILE, 'utf8')) } catch { return { enabled: false } }
}
function saveState(state) {
  fs.mkdirSync(join(process.cwd(), 'data'), { recursive: true })
  fs.writeFileSync(STATE_FILE, JSON.stringify(state, null, 2))
}

global.restrictedMode = !!loadState().enabled

const handler = async (m, { conn, command, args }) => {
  const state = loadState()
  const arg = (args[0] || '').toLowerCase()

  if (arg === 'on') {
    state.enabled = true
    saveState(state)
    global.restrictedMode = true
    return conn.reply(m.chat, '✦ تم تفعيل الوضع المقيّد — البوت الحين ينفذ أوامر النخبة بس', m)
  }
  if (arg === 'off') {
    state.enabled = false
    saveState(state)
    global.restrictedMode = false
    return conn.reply(m.chat, '✦ تم إيقاف الوضع المقيّد — البوت يرد على الكل', m)
  }
  return conn.reply(m.chat, `✦ الوضع المقيّد الحين: ${state.enabled ? 'مفعّل ✅' : 'متوقف ❌'}\n\nللتفعيل: ${command} on\nللإيقاف: ${command} off`, m)
}

handler.command = ['مقيد', 'restricted']
handler.help = ['مقيد <on/off>']
handler.tags = ['owner']
export default handler
