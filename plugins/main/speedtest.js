// ... (كل الدوال فوق نفسها بدون تغيير، مع استبدال timeout بـ signal: AbortSignal.timeout(...))

let handler = async (m, { conn }) => {
    await m.react("🔴")
    try {
        const r = await runSpeedtest()
        const text =
`> \`\`\`Testing From ${r.isp}\`\`\`

────────────────
- *\`Hosted :\`* ${r.server.sponsor}
- *\`Location :\`* ${r.server.name}, ${r.server.country} [${r.server.d.toFixed(2)} km]
- *\`Ping :\`* ${r.ping.toFixed(2)} ms
- ▾ *\`Inbound :\`* ${(r.download / 1e6).toFixed(2)} Mb/s
- ▵ *\`Outbound :\`* ${(r.upload / 1e6).toFixed(2)} Mb/s

────────────────`
        await m.reply(text)
        await m.react("🟢")
    } catch (e) {
        await m.reply(`❌ Speedtest failed:\n${e.message}`)
    }
}

handler.help = ["speedtest"]
handler.tags = ['info']
handler.command = /^(speedtest)$/i
export default handler