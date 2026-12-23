let handler = async (m, { conn, usedPrefix: _p, command, args, text, isAdmin, isOwner }) => {
    const getChat = (jid) => (db.data.chats[jid] ||= {})
    const vars = `> *المتغيرات:*
  - @user ← منشن العضو
  - @subject ← اسم القروب
  - @decription ← وصف القروب`

    // ===== قائمة القروبات (للأونر) =====
    if (/^welcomelist$/i.test(command)) {
        if (!isOwner) return global.dfail('owner', m, conn)
        let groups = Object.values(await conn.groupFetchAllParticipating())
        if (!groups.length) return m.reply('_البوت مو موجود في أي قروب_')
        let list = groups.map((g, i) => `${i + 1}. ${g.subject}\n   ${getChat(g.id).welcome ? '✅ مفعّل' : '❌ مطفّي'}`).join('\n\n')
        return m.reply(`*قروبات البوت:*\n\n${list}\n\n` +
            `للتحكم:\n${_p}welcome on 3\n${_p}welcome off 3\n${_p}welcome on all\n${_p}welcome off all`)
    }

    // ===== تفعيل / إيقاف =====
    if (/^welcome$/i.test(command)) {
        let [mode, target] = args
        mode = (mode || '').toLowerCase()

        // عرض الحالة
        if (!['on', 'off'].includes(mode)) {
            if (!m.isGroup) return m.reply(`استخدم:\n${_p}welcomelist\n${_p}welcome on|off <رقم القروب | all>`)
            let c = getChat(m.chat)
            return m.reply(`*حالة الترحيب:* ${c.welcome ? '✅ مفعّل' : '❌ مطفّي'}

*رسالة الترحيب:*
${c.sWelcome || '_الافتراضية_'}

*رسالة التوديع:*
${c.sBye || '_الافتراضية_'}

الأوامر:
${_p}welcome on / off
${_p}setwelcome <نص>
${_p}setbye <نص>
${_p}resetwelcome / ${_p}resetbye`)
        }
        const value = mode === 'on'

        // تحكم من أي مكان (أونر فقط)
        if (target) {
            if (!isOwner) return global.dfail('owner', m, conn)
            let groups = Object.values(await conn.groupFetchAllParticipating())
            if (target.toLowerCase() === 'all') {
                groups.forEach(g => getChat(g.id).welcome = value)
                return m.reply(`تم ${value ? 'تفعيل' : 'إيقاف'} الترحيب في *${groups.length}* قروب`)
            }
            let g = groups[parseInt(target) - 1]
            if (!g) return m.reply(`رقم غلط، شوف الأرقام من ${_p}welcomelist`)
            getChat(g.id).welcome = value
            return m.reply(`تم ${value ? 'تفعيل' : 'إيقاف'} الترحيب في *${g.subject}*`)
        }

        // داخل القروب (أدمن أو أونر)
        if (!m.isGroup) return m.reply(`حدد رقم القروب، شوف ${_p}welcomelist`)
        if (!(isAdmin || isOwner)) return global.dfail('admin', m, conn)
        getChat(m.chat).welcome = value
        return m.reply(`تم ${value ? 'تفعيل ✅' : 'إيقاف ❌'} الترحيب في هذا القروب`)
    }

    // ===== تغيير الرسائل / إعادتها (داخل القروب) =====
    if (!m.isGroup) return m.reply('_هذا الأمر يشتغل داخل القروبات فقط_')
    if (!(isAdmin || isOwner)) return global.dfail('admin', m, conn)
    let chat = getChat(m.chat)

    if (/^setwelcome$/i.test(command)) {
        if (!text) return m.reply(`مثال: ${_p + command} <النص>\n\n${vars}\n\n*نص مثال:*\nأهلاً بك في @subject يا @user!`)
        chat.sWelcome = text
        return m.reply('تم حفظ رسالة الترحيب ✅')
    }
    if (/^setbye$/i.test(command)) {
        if (!text) return m.reply(`مثال: ${_p + command} <النص>\n\n${vars}\n\n*نص مثال:*\nمع السلامة @user!`)
        chat.sBye = text
        return m.reply('تم حفظ رسالة التوديع ✅')
    }
    if (/^resetwelcome$/i.test(command)) {
        delete chat.sWelcome
        return m.reply('رجعت رسالة الترحيب للافتراضية')
    }
    if (/^resetbye$/i.test(command)) {
        delete chat.sBye
        return m.reply('رجعت رسالة التوديع للافتراضية')
    }
}
handler.help = ['welcome on|off', 'welcomelist', 'setwelcome <text>', 'setbye <text>', 'resetwelcome', 'resetbye']
handler.tags = ['group']
handler.command = /^(welcome|welcomelist|setwelcome|setbye|resetwelcome|resetbye)$/i

export default handler