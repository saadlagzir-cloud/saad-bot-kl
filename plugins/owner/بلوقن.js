// 𝐒𝐀𝐀𝐃 𝐁𝐎𝐓 — إدارة البلقنز (عرض / لست / اضف / حذف) — خاص بالأونر

import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { downloadContentFromMessage } from "@whiskeysockets/baileys";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const box = (title, lines = []) => {
  const body = lines.map((l) => `│ ${l}`).join('\n');
  return `╭─┈─┈─┈─⟞ ${title} ⟝─┈─┈─┈─╮\n${body}\n╰─┈─┈─┈─┈─┈─┈─┈─┈─┈─┈─┈─╯`;
};

let handler = async (m, { conn, args, usedPrefix, command }) => {

  const react = async (e) => {
    try { await conn.sendMessage(m.chat, { react: { text: e, key: m.key } }) } catch {}
  };

  const pluginsDir = path.dirname(__dirname);

  const getAllPluginFiles = (dir, fileList = []) => {
    if (!fs.existsSync(dir)) return fileList;
    for (const file of fs.readdirSync(dir)) {
      const filePath = path.join(dir, file);
      if (fs.statSync(filePath).isDirectory()) getAllPluginFiles(filePath, fileList);
      else if (file.endsWith(".js") && filePath !== __filename) fileList.push(filePath);
    }
    return fileList;
  };
  const getPlugins = () => getAllPluginFiles(pluginsDir);

  const findPlugin = (name) => {
    const searchName = name.replace(/\.js$/i, "").trim().toLowerCase();
    const allFiles = getPlugins();
    return allFiles.find((f) => path.basename(f, '.js').toLowerCase() === searchName)
        || allFiles.find((f) => path.basename(f).toLowerCase().includes(searchName))
        || null;
  };

  const action = (args[0] || "").toLowerCase();

  // ───────── عرض بلقن ─────────
  if (/^(عرض|show|get)$/i.test(action)) {
    const nameArg = args.slice(1).join(" ").trim();
    if (!nameArg) return m.reply(box('📄 عرض بلقن', [`الاستخدام: ${usedPrefix}${command} عرض <اسم_الملف>`]));

    const fullPath = findPlugin(nameArg);
    if (!fullPath) {
      await react("❌");
      return m.reply(box('❌ خطأ', [`الملف "${nameArg}" غير موجود في البوت`]));
    }

    const foundFile = path.basename(fullPath);
    const code = fs.readFileSync(fullPath, "utf-8");
    const fileSize = (code.length / 1024).toFixed(2);
    const totalLines = code.split('\n').length;

    await react("📄");
    const header = box('📄 ' + foundFile, [
      `المسار: ${path.relative(pluginsDir, fullPath)}`,
      `الحجم: ${fileSize} KB | الأسطر: ${totalLines}`
    ]);
    return conn.sendMessage(m.chat, { text: `${header}\n\n\`\`\`javascript\n${code}\n\`\`\`` }, { quoted: m });
  }

  // ───────── لست البلقنز ─────────
  if (/^(لست|list)$/i.test(action)) {
    const allFiles = getPlugins();
    if (!allFiles.length) {
      await react("📦");
      return m.reply(box('📂 لا يوجد بلقنز', []));
    }
    const lines = allFiles.map((f, i) => `${i + 1}. ${path.relative(pluginsDir, f)}`);
    lines.push('', `📊 المجموع: ${allFiles.length} بلقن`);
    await react("📦");
    return m.reply(box('📦 قائمة البلقنز', lines));
  }

  // ───────── حذف بلقن ─────────
  if (/^(حذف|delete|del|remove)$/i.test(action)) {
    const nameArg = args.slice(1).join(" ").trim();
    if (!nameArg) return m.reply(box('🗑️ حذف بلقن', [`الاستخدام: ${usedPrefix}${command} حذف <اسم_الملف>`]));

    const fullPath = findPlugin(nameArg);
    if (!fullPath) {
      await react("❌");
      return m.reply(box('❌ خطأ', [`الملف "${nameArg}" غير موجود`]));
    }

    const foundFile = path.basename(fullPath);
    const code = fs.readFileSync(fullPath, "utf-8");
    const fileSize = (code.length / 1024).toFixed(2);
    const lineCount = code.split('\n').length;

    fs.unlinkSync(fullPath);
    if (global.plugins?.[foundFile]) delete global.plugins[foundFile]
    if (global.pluginPaths?.[foundFile]) delete global.pluginPaths[foundFile]

    await react("🗑️");
    return m.reply(box('🗑️ تم الحذف بنجاح', [
      `الملف: ${path.relative(pluginsDir, fullPath)}`,
      `الحجم: ${fileSize} KB | الأسطر: ${lineCount}`
    ]));
  }

  // ───────── إضافة بلقن (يدعم مسارات مثل tools/تست) ─────────
  if (/^(اضف|اضافه|اضافة|add)$/i.test(action)) {
    const quoted = m.quoted;
    if (!quoted) {
      await react("❌");
      return m.reply(box('❌ خطأ', ['يرجى الرد على رسالة تحتوي على كود أو ملف بلقن']));
    }

    const targetPathArg = args.slice(1).join(" ").trim();
    let code = "";
    let relativeSavePath = "";

    const docMsg = quoted.message?.documentMessage || quoted.message?.documentWithCaptionMessage?.message?.documentMessage || null;

    if (docMsg) {
      let buffer;
      try { buffer = await quoted.download() } catch {
        try {
          const stream = await downloadContentFromMessage(docMsg, "document");
          const chunks = [];
          for await (const c of stream) chunks.push(c);
          buffer = Buffer.concat(chunks);
        } catch (e) {
          await react("❌");
          return m.reply(`❌ فشل تحميل الملف: ${e.message}`);
        }
      }
      const docFileName = docMsg.fileName || `plugin_${Date.now()}.js`;
      relativeSavePath = targetPathArg
        ? (targetPathArg.endsWith('.js') ? targetPathArg : `${targetPathArg}.js`)
        : (docFileName.endsWith('.js') ? docFileName : `${docFileName}.js`);
      code = buffer.toString("utf-8");
    } else {
      code = quoted.text || quoted.body || "";
      if (!code.trim()) {
        await react("❌");
        return m.reply(box('❌ خطأ', ['الرسالة فارغة وليست كوداً']));
      }
      if (targetPathArg) {
        relativeSavePath = targetPathArg.endsWith('.js') ? targetPathArg : `${targetPathArg}.js`;
      } else {
        let extractedName = null;
        const m1 = code.match(/handler\.command\s*=\s*\/\^\(?([^)\/\\s]+)/);
        if (m1) extractedName = m1[1].trim();
        if (!extractedName) {
          const m2 = code.match(/handler\.command\s*=\s*\[['"`]([^'"`]+)['"`]/);
          if (m2) extractedName = m2[1].trim();
        }
        relativeSavePath = `${extractedName || 'plugin_' + Date.now().toString(36)}.js`;
      }
    }

    const savePath = path.join(pluginsDir, relativeSavePath);
    const targetDir = path.dirname(savePath);
    if (!fs.existsSync(targetDir)) fs.mkdirSync(targetDir, { recursive: true });

    const isEdit = fs.existsSync(savePath);
    fs.writeFileSync(savePath, code, "utf-8");

    const fileSize = (code.length / 1024).toFixed(2);
    const lineCount = code.split('\n').length;

    await react("✅");
    return m.reply(box(isEdit ? '✏️ تم التعديل' : '✅ تمت الإضافة', [
      `الملف: ${relativeSavePath}`,
      `الحجم: ${fileSize} KB | الأسطر: ${lineCount}`
    ]));
  }

  await react("📦");
  return m.reply(box('📦 إدارة البلقنز', [
    'لست — عرض كل البلقنز',
    'عرض <اسم> — عرض كود بلقن',
    'اضف — إضافة بلقن جديد (رد على كود/ملف، يدعم مسارات مثل tools/تست)',
    'حذف <اسم> — حذف بلقن'
  ]));
};

handler.usage = ["بلوقن"];
handler.tags = ["owner"];
handler.category = "owner";
handler.command = ["بلوقن", "plugin", "plugins"];

export default handler;
