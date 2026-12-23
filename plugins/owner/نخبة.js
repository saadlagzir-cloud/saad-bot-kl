// 𝐒𝐀𝐀𝐃 𝐁𝐎𝐓 - إدارة النخبة
//
// .نخبة                    ← قائمة النخبة
// .نخبة اضافة @شخص|رقم     ← إضافة (أو بالرد على رسالته)
// .نخبة ازالة @شخص|رقم     ← إزالة
// اختصارات: .اضافة_نخبة  .ازالة_نخبة

import { addElite, removeElite, listElite, normalizeNumber } from '../../src/core/elite.js'

const ADD = new Set(['اضافة', 'إضافة', 'اضف', 'add', '+'])
const DEL = new Set(['ازالة', 'إزالة', 'احذف', 'حذف', 'شيل', 'remove', 'del', '-'])

// يحول jid/lid إلى كل الأرقام الممكنة (الرقم الحقيقي + الـ LID) عشان المطابقة تشتغل بالنوعين
function resolveTargets(m, args, participants = []) {
  const found = new Set()
  const push = (v) => { const n = normalizeNumber(v); if (n.length >= 5) found.add(n) }

  const jids = [
    ...(m.mentionedJid || []),
    m.quoted?.sender,
  ].filter(Boolean)

  for (const jid of jids) {
    push(jid)
    const p = participants.find((x) => x?.jid === jid || x?.id === jid || x?.lid === jid)
    if (p) { push(p.jid); push(p.id); push(p.lid); push(p.phoneNumber) }
  }
  for (const a of args) if (/^\+?[\d\s-]{5,}$/.test(a)) push(a)
  return [...found]
}

const handler = async (m, { conn, args, command, usedPrefix, participants }) => {
  let action = null
  const cmd = command.toLowerCase()
  if (['اضافة_نخبة', 'addelite'].includes(cmd)) action = 'add'
  else if (['ازالة_نخبة', 'delelite'].includes(cmd)) action = 'del'
  else if (args[0] && ADD.has(args[0].toLowerCase())) { action = 'add'; args = args.slice(1) }
  else if (args[0] && DEL.has(args[0].toLowerCase())) { action = 'del'; args = args.slice(1) }

  if (!action) {
    const { bot, list } = listElite()
    const fmt = (arr) => arr.length ? arr.map((n, i) => `${i + 1}. ${n}`).join('\n') : '—'
    return m.reply(
`*قائمة النخبة*

*رقم البوت (محمي):*
${fmt(bot)}

*النخبة المضافة (${list.length}):*
${fmt(list)}

${usedPrefix}نخبة اضافة @شخص
${usedPrefix}نخبة ازالة @شخص`)
  }

  const targets = resolveTargets(m, args, participants)
  if (!targets.length) {
    return m.reply(`منشن الشخص أو رد على رسالته أو اكتب رقمه.\nمثال: ${usedPrefix}${command} @شخص`)
  }

  if (action === 'add') {
    const added = addElite(targets)
    return m.reply(added.length
      ? `✅ تمت إضافة ${added.length} للنخبة`
      : 'ℹ️ هذا الشخص نخبة من قبل')
  }

  const { removed, blocked } = removeElite(targets)
  if (blocked.length && !removed.length) return m.reply('⛔ رقم البوت نخبة محمية وما ينشال.')
  return m.reply(removed.length
    ? `✅ تمت إزالة ${removed.length} من النخبة`
    : 'ℹ️ هذا الشخص مو في النخبة')
}

handler.help = ['نخبة']
handler.tags = ['owner']
handler.command = /^(نخبة|النخبة|elite|اضافة_نخبة|ازالة_نخبة|addelite|delelite)$/i

export default handler
