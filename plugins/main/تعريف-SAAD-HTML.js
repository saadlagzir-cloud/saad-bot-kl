import { Buffer } from 'buffer'

const bootStartedAt = globalThis.__saadBootStartedAt || (globalThis.__saadBootStartedAt = Date.now())
const channelUrl = 'https://whatsapp.com/channel/0029Vb9DhLNBfxo8xIU22K2p'
const developerNumbers = ['212656113951', '212728217778']

function formatUptime(ms) {
  const total = Math.floor(ms / 1000)
  const days = Math.floor(total / 86400)
  const hours = Math.floor((total % 86400) / 3600)
  const minutes = Math.floor((total % 3600) / 60)
  const seconds = total % 60
  return `${days}d ${hours}h ${minutes}m ${seconds}s`
}

function numberFromJid(jid = '') {
  return jid.split('@')[0].replace(/[^0-9]/g, '') || 'Unknown'
}

function escapeHtml(value = '') {
  return String(value).replace(/[&<>"']/g, char => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[char]))
}

const handler = async (m, { conn }) => {
  try {
    const botJid = conn.user?.jid || ''
    const botNumber = numberFromJid(botJid)
    const chatType = m.chat?.endsWith('@g.us') ? 'Group Chat' : 'Private Chat'
    const plugins = Object.values(global.plugins || {}).filter(Boolean)
    const commandCount = plugins.reduce((total, plugin) => {
      const commands = plugin.command
      return total + (Array.isArray(commands) ? commands.length : commands ? 1 : 0)
    }, 0)
    const memory = process.memoryUsage()
    const uptime = formatUptime(Date.now() - bootStartedAt)
    const startedAt = new Date(bootStartedAt).toLocaleString('en-GB', { hour12: false })
    const developers = developerNumbers.map(number => `+${number}`).join('  •  ')
    const renderedHtml = `
<style>
*{box-sizing:border-box;-webkit-tap-highlight-color:transparent}
body{margin:0;background:transparent;color:#eee;font-family:Arial,sans-serif}
.page{max-width:400px;margin:auto;padding:18px;background:linear-gradient(150deg,#09051a,#17102d 55%,#0d0820);border:1px solid #8b5cf6;border-radius:24px;box-shadow:0 0 30px #4c1d95,inset 0 0 35px #1e1146}
.hero{text-align:center;padding:8px 0 18px}.logo{width:64px;height:64px;margin:auto;border-radius:20px;display:flex;align-items:center;justify-content:center;background:linear-gradient(135deg,#a855f7,#2563eb);font-size:34px;box-shadow:0 0 22px #7c3aed}.title{margin-top:12px;font-size:25px;font-weight:900;color:#fff;text-shadow:0 0 14px #a78bfa}.sub{margin-top:5px;color:#c4b5fd;font-size:12px;letter-spacing:1px}
.section{margin-top:12px;color:#c4b5fd;font-size:13px;font-weight:bold}.box{margin-top:7px;padding:13px 14px;border:1px solid #312e81;border-radius:15px;background:rgba(20,14,45,.82)}.row{display:flex;justify-content:space-between;gap:10px;padding:8px 0;border-bottom:1px solid #272052;font-size:12px}.row:last-child{border-bottom:0}.key{color:#a5b4fc}.value{color:#fff;text-align:right;font-weight:bold}.online{color:#4ade80}.grid{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:7px}.stat{padding:12px 8px;text-align:center;border:1px solid #312e81;border-radius:14px;background:#15102b}.stat small{display:block;color:#a5b4fc;font-size:10px}.stat b{display:block;margin-top:5px;color:#fff;font-size:16px}.links{display:grid;gap:8px;margin-top:8px}.link{display:block;padding:12px;border-radius:13px;background:linear-gradient(90deg,#25134f,#172554);border:1px solid #4338ca;color:#ddd6fe;text-align:center;font-size:12px;text-decoration:none}.footer{margin-top:16px;color:#7c6f9e;text-align:center;font-size:10px}
</style>
<div class="page">
 <div class="hero"><div class="logo">S</div><div class="title">𝐒𝐀𝐀𝐃 𝐁𝐎𝐓</div><div class="sub">SMART WHATSAPP AUTOMATION SYSTEM</div></div>
 <div class="section">SYSTEM STATUS</div>
 <div class="box"><div class="row"><span class="key">Status</span><span class="value online">● ONLINE</span></div><div class="row"><span class="key">Uptime</span><span class="value">${escapeHtml(uptime)}</span></div><div class="row"><span class="key">Started</span><span class="value">${escapeHtml(startedAt)}</span></div><div class="row"><span class="key">Chat type</span><span class="value">${escapeHtml(chatType)}</span></div></div>
 <div class="section">BOT INFORMATION</div>
 <div class="box"><div class="row"><span class="key">Bot number</span><span class="value">+${escapeHtml(botNumber)}</span></div><div class="row"><span class="key">Platform</span><span class="value">Termux / Android</span></div><div class="row"><span class="key">Runtime</span><span class="value">Node.js ${escapeHtml(process.version)}</span></div><div class="row"><span class="key">Engine</span><span class="value">Baileys / WA Web</span></div></div>
 <div class="section">LIVE STATISTICS</div>
 <div class="grid"><div class="stat"><small>PLUGINS</small><b>${plugins.length}</b></div><div class="stat"><small>COMMANDS</small><b>${commandCount}</b></div><div class="stat"><small>MEMORY</small><b>${Math.round(memory.rss / 1024 / 1024)} MB</b></div><div class="stat"><small>VERSION</small><b>S1</b></div></div>
 <div class="section">DEVELOPER & FEATURES</div>
 <div class="box"><div class="row"><span class="key">Developers</span><span class="value">${escapeHtml(developers)}</span></div><div class="row"><span class="key">Permission</span><span class="value">Elite System</span></div><div class="row"><span class="key">Database</span><span class="value">Active</span></div><div class="row"><span class="key">Protection</span><span class="value">Enabled</span></div></div>
 <div class="section">CONNECT WITH US</div>
 <div class="links"><a class="link" href="${channelUrl}">▣ Official Channel</a><a class="link" href="https://wa.me/${developerNumbers[0]}">▣ Developer Contact</a><a class="link" href="https://wa.me/${developerNumbers[1]}">▣ Support Contact</a></div>
 <div class="footer">𝐒𝐀𝐀𝐃 𝐁𝐎𝐓 • Built for WhatsApp • 2026</div>
</div>`

    const data = Buffer.from(JSON.stringify({
      response_id: `saad-about-${Date.now()}`,
      sections: [{
        view_model: {
          primitive: { __typename: 'GenAIaeacdsnwHtmlPrimitive', payload: renderedHtml, trusted_sources: [] },
          __typename: 'GenAISingleLayoutViewModel'
        }
      }]
    })).toString('base64')

    await conn.relayMessage(m.chat, {
      messageContextInfo: { deviceListMetadata: {}, deviceListMetadataVersion: 2, botMetadata: {} },
      botForwardedMessage: {
        message: {
          richResponseMessage: {
            messageType: 1,
            submessages: [{ messageType: 2, messageText: '𝐒𝐀𝐀𝐃 𝐁𝐎𝐓 — BOT PROFILE' }],
            unifiedResponse: { data },
            contextInfo: {
              stanzaId: m.key?.id,
              participant: m.key?.participant || m.key?.remoteJid,
              quotedMessage: m.message || {},
              forwardingScore: 1,
              isForwarded: true,
              forwardedAiBotMessageInfo: { botJid },
              forwardOrigin: 4
            }
          }
        }
      }
    }, { messageId: `saad-about-${Date.now()}` })
  } catch (error) {
    console.error('[SAAD ABOUT ERROR]', error)
    await m.reply(`About error: ${error.message}`)
  }
}

handler.command = ['تعريف', 'about', 'botinfo']
handler.help = ['تعريف']
handler.tags = ['main']

export default handler
