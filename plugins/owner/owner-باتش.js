import fs from 'fs'
import path from 'path'
import AdmZip from 'adm-zip'

let currentPath = process.cwd()

const PROTECTED_FILES = [
  'config.js', 'index.js', 'package.json', 'package-lock.json',
  'database.json', 'data.json', '.env', '.git', 'session',
  'creds.json', 'auth_info.json', 'session.json'
]

const HIDDEN_FILES = [
  '.env', '.git', 'session', 'creds.json',
  'auth_info.json', 'session.json', 'database.json',
  'data.json', 'package-lock.json', 'Sessions', 'groups.json'
]

// الحاجات اللي مش هتدخل في الضغط (الملفات المخفية + node_modules عشان الحجم)
const SKIP_IN_ZIP = [...HIDDEN_FILES, 'node_modules']

// أقصى حجم للإرسال (100 ميجا)
const MAX_SIZE = 100 * 1024 * 1024

const formatSize = (bytes) => {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(2)} KB`
  return `${(bytes / 1024 / 1024).toFixed(2)} MB`
}

// إضافة مجلد للـ zip بشكل متكرر مع تخطي الملفات المخفية جوه المجلدات الفرعية كمان
function addFolderToZip(zip, folderPath, zipPath = '') {
  const entries = fs.readdirSync(folderPath, { withFileTypes: true })
  for (const entry of entries) {
    if (SKIP_IN_ZIP.includes(entry.name)) continue
    const fullPath = path.join(folderPath, entry.name)
    const relPath = zipPath ? path.posix.join(zipPath, entry.name) : entry.name
    if (entry.isDirectory()) {
      zip.addFile(relPath + '/', Buffer.alloc(0))
      addFolderToZip(zip, fullPath, relPath)
    } else if (entry.isFile()) {
      zip.addLocalFile(fullPath, zipPath)
    }
  }
}

let handler = async (m, { conn, text }) => {

  let args = text ? text.split(' ') : []
  let action = args[0] ? args[0].toLowerCase() : ''
  let target = args[1]

  try {
    if (!action) {
      let files = await fs.promises.readdir(currentPath, { withFileTypes: true })
      let filteredFiles = files.filter(f => !HIDDEN_FILES.includes(f.name))
      let list = filteredFiles.map((f, i) => `${i + 1}. ${f.isDirectory() ? '📁' : '📄'} ${f.name}`).join('\n')
      return m.reply(`📂 *المجلد الحالي:*\n\n${list}\n\n🔹 *طريقة الاستخدام:*\n• *.ملفات فتح 4* ← للدخول لمجلد\n• *.ملفات رجوع* ← للرجوع للمجلد الأساسي\n• *.ملفات عرض 3* ← لعرض محتوى ملف\n• *.ملفات تحميل 5* ← لتحميل ملف أو مجلد (مضغوط)\n• *.ملفات حذف 6* ← لحذف ملف\n• *.ملفات اضافه test.js* ← لإنشاء ملف جديد`)
    }

    if (action === 'فتح') {
      if (!target || target === '..' || target === '../' || target.includes('..')) {
        return m.reply('🚫 غير مسموح بالخروج من مجلد البوت.')
      }
      let files = await fs.promises.readdir(currentPath, { withFileTypes: true })
      let filteredFiles = files.filter(f => !HIDDEN_FILES.includes(f.name))
      let index = parseInt(target) - 1
      if (isNaN(index) || index < 0 || index >= filteredFiles.length) return m.reply('⚠️ رقم غير صالح.')
      let chosen = filteredFiles[index]
      if (!chosen.isDirectory()) return m.reply('❌ هذا ملف وليس مجلد.')

      currentPath = path.join(currentPath, chosen.name)
      let sub = await fs.promises.readdir(currentPath, { withFileTypes: true })
      let filteredSub = sub.filter(f => !HIDDEN_FILES.includes(f.name))
      let list = filteredSub.map((f, i) => `${i + 1}. ${f.isDirectory() ? '📁' : '📄'} ${f.name}`).join('\n')
      return m.reply(`\n${list}`)
    }

    if (action === 'رجوع') {
      const botRoot = process.cwd()
      if (currentPath === botRoot) {
        return m.reply('📂 انت بالفعل في المجلد الأساسي للبوت.')
      }
      currentPath = botRoot
      let files = await fs.promises.readdir(currentPath, { withFileTypes: true })
      let filteredFiles = files.filter(f => !HIDDEN_FILES.includes(f.name))
      let list = filteredFiles.map((f, i) => `${i + 1}. ${f.isDirectory() ? '📁' : '📄'} ${f.name}`).join('\n')
      return m.reply(`\n${list}`)
    }

    if (action === 'عرض') {
      let files = await fs.promises.readdir(currentPath, { withFileTypes: true })
      let filteredFiles = files.filter(f => !HIDDEN_FILES.includes(f.name))
      let index = parseInt(target) - 1
      if (isNaN(index) || index < 0 || index >= filteredFiles.length) return m.reply('⚠️ رقم غير صالح.')
      let chosen = filteredFiles[index]
      if (chosen.isDirectory()) return m.reply('📁 هذا مجلد وليس ملف.')
      let filePath = path.join(currentPath, chosen.name)
      let content = await fs.promises.readFile(filePath, 'utf8')
      const stats = await fs.promises.stat(filePath)
      const sizeKB = (stats.size / 1024).toFixed(2)
      const lines = content.split('\n').length
      const ext = path.extname(chosen.name).replace('.', '') || 'txt'

      const caption = `
╭━━━━━━━━━━━━━━━━━━━╮
   *File Info*
╰━━━━━━━━━━━━━━━━━━━╯

┌───────────────────┐
│ *name :* ${chosen.name}
│ *size :* ${sizeKB} KB
│ *lines :* ${lines}
│ *type :* ${ext.toUpperCase()}
│ *path :* ${currentPath.replace(process.cwd(), '.') || '.'}
└───────────────────┘

━━━━━━━━━━━━━━━━━━━
  > *By Zeno* 
━━━━━━━━━━━━━━━━━━━
`.trim()

      return conn.sendMessage(m.chat, {
        document: Buffer.from(content, 'utf8'),
        fileName: chosen.name,
        mimetype: 'text/plain',
        caption
      }, { quoted: m })
    }

    if (action === 'تحميل') {
      let files = await fs.promises.readdir(currentPath, { withFileTypes: true })
      let filteredFiles = files.filter(f => !HIDDEN_FILES.includes(f.name))
      if (!filteredFiles.length) return m.reply('⚠️ المجلد فاضي.')
      if (!target) return m.reply('⚠️ اكتب رقم الملف أو المجلد.\nمثال: *.ملفات تحميل 3*')

      let index = parseInt(target) - 1
      if (isNaN(index) || index < 0 || index >= filteredFiles.length) {
        return m.reply(`⚠️ رقم غير صالح. متاح من 1 لحد ${filteredFiles.length}.`)
      }

      let chosen = filteredFiles[index]
      let itemPath = path.join(currentPath, chosen.name)
      const relPath = currentPath.replace(process.cwd(), '.') || '.'

      // ملف عادي
      if (!chosen.isDirectory()) {
        const stats = await fs.promises.stat(itemPath)
        if (stats.size > MAX_SIZE) {
          return m.reply(`🚫 الملف كبير جداً (${formatSize(stats.size)}). الحد الأقصى ${formatSize(MAX_SIZE)}.`)
        }
        const buffer = await fs.promises.readFile(itemPath)
        const ext = path.extname(chosen.name).replace('.', '') || 'file'

        const caption = `
╭━━━━━━━━━━━━━━━━━━━╮
   *File Download*
╰━━━━━━━━━━━━━━━━━━━╯

┌───────────────────┐
│ *name :* ${chosen.name}
│ *size :* ${formatSize(stats.size)}
│ *type :* ${ext.toUpperCase()}
│ *path :* ${relPath}
└───────────────────┘

━━━━━━━━━━━━━━━━━━━
  > *By Zeno* 
━━━━━━━━━━━━━━━━━━━
`.trim()

        return conn.sendMessage(m.chat, {
          document: buffer,
          fileName: chosen.name,
          mimetype: 'application/octet-stream',
          caption
        }, { quoted: m })
      }

      // مجلد ← يتضغط zip
      await m.reply(`⏳ جاري ضغط المجلد *${chosen.name}*...`)

      const zip = new AdmZip()
      addFolderToZip(zip, itemPath)
      const zipBuffer = zip.toBuffer()
      const filesCount = zip.getEntries().filter(e => !e.isDirectory).length

      if (zipBuffer.length > MAX_SIZE) {
        return m.reply(`🚫 المجلد بعد الضغط كبير جداً (${formatSize(zipBuffer.length)}). الحد الأقصى ${formatSize(MAX_SIZE)}.`)
      }

      const caption = `
╭━━━━━━━━━━━━━━━━━━━╮
   *Folder Download*
╰━━━━━━━━━━━━━━━━━━━╯

┌───────────────────┐
│ *name :* ${chosen.name}.zip
│ *size :* ${formatSize(zipBuffer.length)}
│ *files :* ${filesCount}
│ *path :* ${relPath}
└───────────────────┘

━━━━━━━━━━━━━━━━━━━
  > *By Zeno* 
━━━━━━━━━━━━━━━━━━━
`.trim()

      return conn.sendMessage(m.chat, {
        document: zipBuffer,
        fileName: `${chosen.name}.zip`,
        mimetype: 'application/zip',
        caption
      }, { quoted: m })
    }

    if (action === 'حذف') {
      try {
        if (!fs.existsSync(currentPath)) return m.reply('⚠️ المسار غير موجود.')
        let files = await fs.promises.readdir(currentPath, { withFileTypes: true })
        let filteredFiles = files.filter(f => !HIDDEN_FILES.includes(f.name))
        if (!filteredFiles || filteredFiles.length === 0) return m.reply('⚠️ المجلد فاضي.')

        const raw = String(target ?? '').trim()
        const index = Number(raw) - 1

        if (!raw) return m.reply('⚠️ اكتب رقم العنصر اللي عايز تحذفه.')
        if (!Number.isFinite(index) || Number.isNaN(index)) return m.reply('⚠️ الرقم مش صالح.')
        if (index < 0 || index >= filteredFiles.length) return m.reply(`⚠️ الرقم خارج النطاق. متاح من 1 لحد ${filteredFiles.length}.`)

        let chosen = filteredFiles[index]
        let filePath = path.join(currentPath, chosen.name)

        if (PROTECTED_FILES.includes(chosen.name)) {
          return m.reply('🚫 الملف محمي ولا يمكن حذفه.')
        }

        if (fs.existsSync(filePath)) {
          let stats = await fs.promises.stat(filePath)
          if (stats.isDirectory()) {
            await fs.promises.rm(filePath, { recursive: true, force: true })
            return m.reply(`✅ تم حذف المجلد *${chosen.name}* بنجاح.`)
          } else {
            await fs.promises.unlink(filePath)
            return m.reply(`✅ تم حذف الملف *${chosen.name}* بنجاح.`)
          }
        } else {
          return m.reply('⚠️ الملف غير موجود.')
        }

      } catch (err) {
        console.error('Error in حذف: ', err)
        return m.reply('⚠️ حصل خطأ أثناء محاولة الحذف.')
      }
    }

    if (action === 'اضافه') {
      if (!target) return m.reply('⚠️ اكتب اسم الملف.\nمثال: *.ملفات اضافه test.js*')
      if (target.includes('..') || target.includes('./') || target.includes('/') || target.includes('\\')) {
        return m.reply('🚫 اسم الملف غير صالح. لا يمكن استخدام .. أو / أو \\')
      }
      if (!path.extname(target)) target = target + '.js'
      let filePath = path.join(currentPath, target)

      const botRoot = process.cwd()
      if (!filePath.startsWith(botRoot)) {
        return m.reply('🚫 غير مسموح بالكتابة خارج مجلد البوت.')
      }

      let content = ''

      try {
        if (m.quoted && m.quoted.text) {
          content = m.quoted.text
        } else if (m.quoted && m.quoted.message) {
          const quotedMsg = m.quoted.message
          if (quotedMsg.conversation) {
            content = quotedMsg.conversation
          } else if (quotedMsg.extendedTextMessage?.text) {
            content = quotedMsg.extendedTextMessage.text
          } else if (quotedMsg.imageMessage?.caption) {
            content = quotedMsg.imageMessage.caption
          } else if (quotedMsg.videoMessage?.caption) {
            content = quotedMsg.videoMessage.caption
          }
        }
      } catch (e) {
        console.log('Error getting quoted text:', e)
      }

      if (!content) {
        let rest = args.slice(2).join(' ')
        if (!rest) return m.reply('⚠️ اكتب محتوى الملف أو رد على رسالة فيها الكود.')
        content = rest
      }

      await fs.promises.writeFile(filePath, content, 'utf8')
      return m.reply(`✅ تم إنشاء الملف: *${target}*`)
    }

    m.reply('❌ أمر غير معروف.')

  } catch (err) {
    console.error(err)
    m.reply(`⚠️ حصل خطأ:\n${err.message}`)
  }
}

handler.help = ['ملفات']
handler.tags = ['owner']
handler.command = /^ملفات$/i
export default handler