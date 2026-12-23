import fs from 'fs'
import { smsg } from '../lib/simple.js'
import { format } from 'util'
import * as ws from 'ws'
import { join } from 'path'
import { fileURLToPath } from 'url'
import { unwatchFile, watchFile } from 'fs'
import chalk from 'chalk'
import failureHandler from '../lib/respuesta.js'
import {
  buildPermissionContext,
  createParticipantIndex,
  getCachedGroupMetadata,
  commandMatches,
  getPluginDirectory,
  getPrefixMatch,
  hydrateDatabaseForMessage,
  isNumber,
  normalizeLidReferences,
  runMaintenance,
} from './handler-utils.js'
import { attachSessionState } from './session-manager.js'
import { OPEN_PLUGINS } from './elite.js'

global.uptimeStart = Date.now()

const SYSTEM_MESSAGE_MAX_AGE_MS = 60_000
const IGNORED_BAILEYS_IDS = [/^NJX-/, /^BAE5.{12}$/, /^B24E.{16}$/]
const UNBAN_COMMAND_FILES = ['grupo-unbanchat.js']
const HAS_PREFIX = /^[\/!#.$%&?+\-,;:*^~|]/

// تحميل print.js مرة وحدة (كاش) بدل استيراده مع كل رسالة
let printModule = null
const loadPrint = () => (printModule ||= import('../lib/print.js').then(m => m.default).catch(() => null))

function getLatestMessage(chatUpdate) {
  const messages = Array.isArray(chatUpdate?.messages) ? chatUpdate.messages : []
  return messages.at(-1) || null
}

function isFreshMessage(message) {
  const rawTimestamp = Number(message?.messageTimestamp || 0)
  const messageTime = rawTimestamp > 0 ? rawTimestamp * 1000 : Date.now()
  return Date.now() - messageTime <= SYSTEM_MESSAGE_MAX_AGE_MS
}

function shouldIgnoreBaileysId(id = '') {
  return IGNORED_BAILEYS_IDS.some((pattern) => pattern.test(id))
}

function parseCommand(text, usedPrefix) {
  const noPrefix = text.replace(usedPrefix, '')
  const parts = noPrefix.trim().split(' ').filter(Boolean)
  const [rawCommand, ...args] = parts
  const _args = noPrefix.trim().split(' ').slice(1)
  return {
    noPrefix,
    args,
    _args,
    text: _args.join(' '),
    command: (rawCommand || '').toLowerCase(),
  }
}

function ensureQueue(conn, m, opts, isElite) {
  if (!opts?.queque || !m?.text || isElite) return
  const queue = conn.msgqueque ||= []
  const previousID = queue.at(-1)
  queue.push(m.id || m.key?.id)
  setTimeout(() => {
    const idx = queue.indexOf(previousID)
    if (idx !== -1) queue.splice(idx, 1)
  }, 5000)
}

async function runPluginHooks(conn, plugin, name, m, context) {
  if (typeof plugin?.all === 'function') {
    try {
      await plugin.all.call(conn, m, context)
    } catch (error) {
      console.error(error)
    }
  }
}

function sanitizeError(error) {
  let text = format(error)
  for (const key of Object.values(global.APIKeys || {})) {
    if (key) text = text.split(String(key)).join('Administrador')
  }
  return text
}

// ===== أوامر الستيكرات (setcmd) =====
function resolveStickerCommand(m) {
  const msg = m.message
  const st = msg?.stickerMessage
    || msg?.ephemeralMessage?.message?.stickerMessage
    || msg?.viewOnceMessage?.message?.stickerMessage
  const raw = st?.fileSha256
  if (!raw) return null
  const table = global.db?.data?.sticker
  if (!table) return null
  let buf
  try { buf = Buffer.from(raw) } catch { return table[String(raw)] || null }
  return table[buf.toString()] || table[buf.toString('base64')] || table[String(raw)] || null
}

// أول رد "للنخبة فقط" لكل شخص مرة كل 30 ثانية (يمنع السبام)
const eliteWarnAt = new Map()
function shouldWarnElite(sender) {
  const now = Date.now()
  if (eliteWarnAt.size > 2000) eliteWarnAt.clear()
  if (now - (eliteWarnAt.get(sender) || 0) < 30_000) return false
  eliteWarnAt.set(sender, now)
  return true
}

const isOpenPlugin = (name, plugin) => plugin?.open === true || OPEN_PLUGINS.has(name)

async function executePlugin(conn, plugin, runner, name, m, extra, permissionContext, sender) {
  const { isElite, isAdmin, isBotAdmin } = permissionContext
  const fail = plugin.fail || global.dfail
  const chat = global.db?.data?.chats?.[m.chat]
  const user = global.db?.data?.users?.[sender]

  // الحظر (النخبة مستثناة)
  if (!UNBAN_COMMAND_FILES.includes(name) && chat?.isBanned && !isElite) return true
  if (m.text && user?.banned && !isElite) {
    if (!user.lastBanMsg || Date.now() - user.lastBanMsg > 30_000) {
      m.reply(`🚫 *لقد تم حظرك، لا يمكنك استخدام الأوامر*\n📑 *السبب: ${user.bannedReason || user.messageSpam || 'غير محدد'}*`)
      user.lastBanMsg = Date.now()
    }
    return true
  }
  if (user?.antispam && !user.banned) user.antispam = 0

  // وضع الأدمن في القروب: النخبة وأدمنية القروب فقط
  if (chat?.modoadmin && m.isGroup && !isAdmin) return true

  // الصلاحية الوحيدة: النخبة (إلا الأوامر المفتوحة)
  if (!isElite && !isOpenPlugin(name, plugin)) {
    if (shouldWarnElite(sender)) fail('elite', m, conn)
    return false
  }

  // شروط تقنية (مو صلاحيات): السياق ومتطلبات البوت
  if (plugin.botAdmin && !isBotAdmin) { fail('botAdmin', m, conn); return false }
  if (plugin.private && m.isGroup) { fail('private', m, conn); return false }
  if (plugin.group && !m.isGroup) { fail('group', m, conn); return false }

  m.isCommand = true

  try {
    await runner.call(conn, m, extra)
  } catch (error) {
    m.error = error
    console.error(error)
    if (error) Promise.resolve(m.reply(sanitizeError(error))).catch(() => {})
  } finally {
    if (typeof plugin.after === 'function') {
      try {
        await plugin.after.call(conn, m, extra)
      } catch (error) {
        console.error(error)
      }
    }
  }
  return true
}

function updateStats(conn, m, sender) {
  const data = global.db?.data
  if (!data || !m || !sender) return
  if (!m.plugin) return
  const stats = data.stats ||= {}
  const now = Date.now()
  const stat = stats[m.plugin] ||= { total: 0, success: 0, last: now, lastSuccess: 0 }
  stat.total += 1
  stat.last = now
  if (m.error == null) {
    stat.success += 1
    stat.lastSuccess = now
  }
}

export async function handler(chatUpdate) {
  attachSessionState(this)
  runMaintenance(this)
  const rawMessage = getLatestMessage(chatUpdate)
  if (!rawMessage || !isFreshMessage(rawMessage)) return

  this.pushMessage?.(chatUpdate?.messages || []).catch(console.error)
  if (global.db && global.db.data == null) await global.loadDatabase?.()

  let m = null
  let sender = null
  try {
    m = await smsg(this, rawMessage) || rawMessage
    if (!m) return
    if (!m.sender || !m.chat) return
    const opts = this.opts || global.opts || {}
    if (typeof m.text !== 'string') m.text = ''

    if (m.isGroup) {
      const chat = global.db?.data?.chats?.[m.chat]
      const primaryBot = chat?.primaryBot || chat?.botPrimario
      if (primaryBot) {
        const universalWords = ['resetbot', 'resetprimario', 'botreset']
        const firstWord = m.text.trim().split(' ')[0]?.toLowerCase().replace(/^[./#]/, '') || ''
        if (!universalWords.includes(firstWord) && this?.user?.jid !== primaryBot) return
      }
    }

    sender = m.fromMe
      ? (this.decodeJid?.(this.user?.id) || this.user?.jid || m.sender)
      : m.isGroup ? (m.key?.participant || m.sender) : (m.key?.remoteJid || m.sender)
    if (!sender) return
    m.__deleteKey = m.key ? { ...m.key } : null
    const groupMetadata = m.isGroup ? await getCachedGroupMetadata(this, m.chat) : {}
    const participants = Array.isArray(groupMetadata?.participants) ? groupMetadata.participants : []
    sender = normalizeLidReferences(m, sender, m.isGroup ? createParticipantIndex(participants) : null)

    hydrateDatabaseForMessage(this, m, sender)

    // ===== تنفيذ أوامر الستيكرات =====
    if (!m.text) {
      try {
        const entry = resolveStickerCommand(m)
        if (entry?.text) {
          let cmd = String(entry.text).trim()
          if (!HAS_PREFIX.test(cmd)) cmd = '.' + cmd
          m.text = cmd
          if (entry.mentionedJid?.length) m.mentionedJid = entry.mentionedJid
        }
      } catch (e) { console.error('[sticker-cmd]', e) }
    }

    if (opts.nyimak) return
    if (!m.fromMe && opts.self) return
    if (opts.swonly && m.chat !== 'status@broadcast') return

    const permissionContext = buildPermissionContext(this, m, sender, participants)
    const { userGroup, botGroup, isRAdmin, isAdmin, isBotAdmin, isElite, isROwner, isOwner, isMods, isPrems } = permissionContext
    ensureQueue(this, m, opts, isElite)

    // أوضاع التشغيل (أمر «بوت» و«مقيد»): تمنع تنفيذ الأوامر على غير النخبة، والحماية تبقى شغالة
    const botMode = global.botMode || 'on'
    const modeBlocked = !isElite && (
      !!global.restrictedMode ||
      botMode === 'off' ||
      (botMode === 'private' && m.isGroup) ||
      (botMode === 'groups' && !m.isGroup) ||
      (Array.isArray(global.botOffChats) && global.botOffChats.includes(m.chat))
    )

    const pluginDir = getPluginDirectory()
    const msgId = m.id || m.key?.id || ''
    const ignoreId = shouldIgnoreBaileysId(msgId)
    const hasText = m.text.length > 0

    for (const name in (global.plugins || {})) {
      const plugin = global.plugins[name]
      if (!plugin || plugin.disabled) continue
      const __filename = global.pluginPaths?.[name] || join(pluginDir, name)
      const baseContext = { chatUpdate, __dirname: pluginDir, __filename }

      if (typeof plugin.all === 'function') await runPluginHooks(this, plugin, name, m, baseContext)
      if (!opts.restrict && plugin.tags?.includes?.('admin')) continue

      const isExecutable = typeof plugin === 'function' || typeof plugin?.run === 'function'
      const hasBefore = typeof plugin.before === 'function'
      // تخطي سريع: ما فيه before ولا نص ← ما يحتاج حساب البادئة
      if (!hasBefore && (!isExecutable || !hasText)) continue

      const match = hasText || hasBefore ? getPrefixMatch(this, plugin, m.text) : null
      if (hasBefore) {
        const beforeContext = { match, conn: this, participants, groupMetadata, user: userGroup, bot: botGroup, isElite, isROwner, isOwner, isMods, isRAdmin, isAdmin, isBotAdmin, isPrems, isDeveloper: isElite, chatUpdate, __dirname: pluginDir, __filename }
        if (await plugin.before.call(this, m, beforeContext)) continue
      }
      if (!isExecutable || !match?.[0]?.[0]) continue
      if (modeBlocked) continue

      const usedPrefix = match[0][0]
      const parsed = parseCommand(m.text, usedPrefix)
      const isAccept = commandMatches(plugin.command, parsed.command)
      global.comando = parsed.command
      if (ignoreId) return
      if (!isAccept) continue

      m.plugin = name
      const chatData = global.db?.data?.chats?.[m.chat] || {}
      const isBotBannedInThisChat = Array.isArray(chatData.bannedBots) && chatData.bannedBots.includes(this.user?.jid)
      if (isBotBannedInThisChat && !UNBAN_COMMAND_FILES.includes(name)) return

      const extra = { match, usedPrefix, ...parsed, conn: this, participants, groupMetadata, user: userGroup, bot: botGroup, isElite, isROwner, isOwner, isMods, isRAdmin, isAdmin, isBotAdmin, isPrems, chatUpdate, __dirname: pluginDir, __filename }
      const executablePlugin = typeof plugin === 'function'
        ? plugin
        : async (message, context) => plugin.run({
            ...context,
            message,
            m: message,
            sender,
            reply: (text, options) => message.reply(text, options),
            quoted: message.quoted,
            sock: this,
            jid: message.chat
          })
      await executePlugin(this, plugin, executablePlugin, name, m, extra, permissionContext, sender)
      break
    }
  } catch (error) {
    console.error(error)
  } finally {
    try {
      if (this.msgqueque && (this.opts || global.opts || {}).queque && m?.text) {
        const queueIndex = this.msgqueque.indexOf(m.id || m.key?.id)
        if (queueIndex !== -1) this.msgqueque.splice(queueIndex, 1)
      }
    } catch {}
    try {
      updateStats(this, m, sender)
    } catch (error) {
      console.error(error)
    }
    // الطباعة في الخلفية بدون ما توقف المعالجة
    if (m && !((this.opts || global.opts || {}).noprint)) {
      loadPrint().then(print => print?.(m, this)).catch(error => console.log(chalk.red('Error en print.js'), error))
    }
  }
}

global.dfail = (type, m, conn) => { failureHandler(type, conn, m) }

const file = typeof global.__filename === 'function' ? global.__filename(import.meta.url, true) : fileURLToPath(import.meta.url)
watchFile(file, async () => {
  unwatchFile(file)
  console.log(chalk.green('Actualizando "handler.js"'))
  if (global.conns?.length > 0) {
    const users = [...new Set(global.conns.filter((conn) => conn.user && conn.ws?.socket && conn.ws.socket.readyState !== ws.CLOSED))]
    for (const userr of users) {
      try { userr.subreloadHandler(false) } catch {}
    }
  }
})

const withTimeout = (p, ms) => Promise.race([p, new Promise(r => setTimeout(() => r(null), ms))])

export async function participantsUpdate({ id, participants, action }) {
  if ((this.opts || global.opts || {})['self']) return
  if (this.isInit) return
  if (global.db.data == null) await global.loadDatabase?.()
  let chat = global.db.data.chats[id] || {}
  switch (action) {
    case 'add':
    case 'remove':
      if (chat.welcome) {
        let groupMetadata = await this.groupMetadata(id).catch(() => ({}))
        // كل الأعضاء بالتوازي، وصورة البروفايل بمهلة 3 ثواني
        await Promise.all(participants.map(async (user) => {
          let apii = { data: null }
          try {
            let pp = await withTimeout(this.profilePictureUrl(user, 'image').catch(() => null), 3000)
            pp = pp || global.gataImg || ''
            if (pp) apii = (await withTimeout(this.getFile(pp).catch(() => null), 3000)) || apii
          } catch (e) {}
          let text = (
            action === 'add'
              ? (chat.sWelcome || 'مرحباً @user!')
                  .replace(/@subject/g, groupMetadata?.subject || id)
                  .replace(/@(decription|description|desc)/g, groupMetadata?.desc?.toString() || '𝐒𝐀𝐀𝐃 𝐁𝐎𝐓')
              : (chat.sBye || 'وداعاً @user!')
          ).replace(/@user/g, '@' + user.split('@')[0])
          this.sendMessage(id, { text, contextInfo: { mentionedJid: [user], externalAdReply: { showAdAttribution: true, renderLargerThumbnail: true, thumbnail: apii?.data || null, title: global.namebot || '𝐒𝐀𝐀𝐃 𝐁𝐎𝐓', mediaType: 1 } } }, { quoted: null }).catch(() => {})
        }))
      }
      break
    case 'promote':
    case 'demote':
      let text2 = (action === 'promote' ? (chat.sPromote || '@user أصبح أدمن') : (chat.sDemote || '@user لم يعد أدمن')).replace('@user', '@' + participants[0].split('@')[0])
      if (chat.detect) this.sendMessage(id, { text: text2, mentions: this.parseMention(text2) })
      break
  }
}

export async function groupsUpdate(groupsUpdate) {
  for (const groupUpdate of groupsUpdate) {
    const id = groupUpdate.id
    if (!id) continue
    let chats = global.db.data?.chats?.[id]
    if (!chats?.detect) continue
  }
}

export async function callUpdate(callUpdate) {
  let isAnticall = global.db.data?.settings?.[this.user.jid]?.antiCall
  if (!isAnticall) return
  for (let nk of callUpdate) {
    if (nk.isGroup == false && nk.status == 'offer') {
      await this.reply(nk.from, `مرحباً @${nk.from.split('@')[0]}، المكالمات غير مسموح بها.`, false, { mentions: [nk.from] }).catch(() => {})
      await this.updateBlockStatus(nk.from, 'block').catch(() => {})
    }
  }
}

export async function deleteUpdate(message) {
  try {
    const { fromMe, id, participant, remoteJid } = message
    if (fromMe) return
    let msg = this.serializeM(this.loadMessage(id))
    let chat = global.db.data?.chats?.[msg?.chat] || {}
    if (!chat?.delete) return
    if (!msg) return
    if (!remoteJid?.endsWith('@g.us') && !remoteJid?.endsWith('@s.whatsapp.net')) return
    await this.sendMessage(msg.chat, { text: `*رسالة محذوفة من @${participant?.split('@')[0]}*`, mentions: [participant] }, { quoted: msg })
    this.copyNForward(msg.chat, msg).catch(() => {})
  } catch (e) { console.error(e) }
}