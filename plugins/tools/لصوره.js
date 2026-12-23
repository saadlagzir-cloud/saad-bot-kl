let handler = async (m, { conn }) => {
  // لازم ترد على ملصق
  if (!m.quoted || m.quoted.mtype !== 'stickerMessage')
    return conn.reply(m.chat, "❌ لازم ترد على ملصق", m)

  try {
    // تحميل الملصق وتحويله
    let stickerBuffer = await m.quoted.download()

    // إرسال الصورة
    await conn.sendMessage(
      m.chat,
      { 
        image: stickerBuffer, 
        caption: "> *🌺⸽⃕❬ 𝐽𝑈𝐿𝐼𝑈𝑺 𝐵𝛩𝑇 ❭ ✨⃨፝⃕✰*"
      },
      { quoted: m }
    )

  } catch (e) {
    console.log(e)
    conn.reply(m.chat, "❌ حصل خطأ أثناء التحويل", m)
  }
}

handler.command = ["لصوره", "تحويل-صوره", "toimg"]
export default handler