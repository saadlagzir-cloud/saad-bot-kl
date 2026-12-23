import os from 'os'
import { performance } from 'perf_hooks'

let handler = async (m, { conn }) => {
  let old = performance.now()
  await new Promise(a => setTimeout(a, 10))
  let neww = performance.now()
  let speed = (neww - old).toFixed(2)

  let uptimeBot = clockString(process.uptime() * 1000)
  let uptimeServer = clockString(os.uptime() * 1000)
  let totalmem = (os.totalmem() / 1024 / 1024 / 1024).toFixed(1)
  let freemem = (os.freemem() / 1024 / 1024 / 1024).toFixed(1)
  let usedmem = (totalmem - freemem).toFixed(1)
  let cpus = os.cpus()[0]?.model || 'Unknown'
  let platform = os.platform()
  let arch = os.arch()
  let nodev = process.version
  let ramUsage = (process.memoryUsage().rss / 1024 / 1024).toFixed(0)
  let heap = (process.memoryUsage().heapUsed / 1024 / 1024).toFixed(0)

  let teks = `⚡ *𝑹𝒆𝒔𝒑𝒐𝒏𝒔𝒆 𝑺𝒑𝒆𝒆𝒅:* ${speed}ms\n` +
             `🤖 *𝑩𝒐𝒕 𝑼𝒑𝒕𝒊𝒎𝒆:* ${uptimeBot}\n` +
             `🌐 *𝑺𝒆𝒓𝒗𝒆𝒓 𝑼𝒑𝒕𝒊𝒎𝒆:* ${uptimeServer}\n` +
             `💻 *𝑺𝒚𝒔𝒕𝒆𝒎:* ${platform} • Node ${nodev}\n` +
             `⚙️ *𝑲𝒆𝒓𝒏𝒆𝒍:* ${os.release()} • ${arch}\n` +
             `🧠 *𝑪𝑷𝑼:* ${cpus}\n` +
             `📊 *𝑳𝒐𝒂𝒅 𝑨𝒗𝒆𝒓𝒂𝒈𝒆:* ${os.loadavg().map(v => v.toFixed(2)).join(' ')}\n` +
             `💾 *𝑹𝑨𝑴 (𝑩𝒐𝒕):* ${ramUsage} MB (Heap: ${heap} MB)\n` +
             `🗄️ *𝑹𝑨𝑴 (𝑺𝒆𝒓𝒗𝒆𝒓):* ${usedmem} GB / ${totalmem} GB`

  await conn.relayMessage(m.chat, {
    messageContextInfo: {
      messageSecret: "lCuDSrCBjd5esgSWhII9qrGsO85w/sL20AGkyg0DWd4="
    },
    eventMessage: {
      contextInfo: {
        stanzaId: "A5669373629356EA84B023F4EE777C6D",
        participant: "116007855239354@lid",
        expiration: 7776000,
        disappearingMode: { initiator: 0 }
      },
      isCanceled: false,
      name: '𝐵𝑂𝑇 - 𝑆𝐸𝑅𝑉𝐸𝑅 𝑆𝑇𝐴𝑇𝑈𝑆',
      description: teks,
      location: {
        degreesLatitude: -6.9175,
        degreesLongitude: 107.6191,
        name: '𝐵𝑜𝑡 𝑂𝑓𝑓𝑖𝑐𝑖𝑎𝑙 • Morocco'
      },
      startTime: Math.floor(Date.now() / 1000),
      endTime: Math.floor(Date.now() / 1000) + 86400,
      extraGuestsAllowed: true,
      isScheduleCall: false
    }
  }, {
    additionalNodes: [{ tag: "meta", attrs: { event_type: "creation" } }]
  })
}

handler.help = ['server','m']
handler.tags = ['info']
handler.command = /^(server|m|status|stats|stat|infobot)$/i

export default handler

function clockString(ms) {
  let h = isNaN(ms)? '--' : Math.floor(ms / 3600000)
  let m = isNaN(ms)? '--' : Math.floor(ms / 60000) % 60
  let s = isNaN(ms)? '--' : Math.floor(ms / 1000) % 60
  return [h, m, s].map(v => v.toString().padStart(2, 0)).join(':')
}