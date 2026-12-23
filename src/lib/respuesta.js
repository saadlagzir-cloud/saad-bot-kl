const newsletterJid = '120363400800862279@newsletter';
const newsletterName = '𝐒𝐀𝐀𝐃 𝐁𝐎𝐓 𝐂𝐇𝐀𝐍𝐍𝐄𝐋';
const packname = '⏤͟͞ू⃪  ̸̷͢𝐒𝐀𝐀𝐃 𝐁𝐎𝐓';

const iconos = [
  "https://files.catbox.moe/27iqyo.jpg",
  "https://files.catbox.moe/95595y.jpg",
  "https://files.catbox.moe/27iqyo.jpg",
  "https://files.catbox.moe/wcv4vu.jpg",
  "https://files.catbox.moe/3oo7u3.jpg",
  "https://files.catbox.moe/rvgcrk.jpg",
  "https://files.catbox.moe/7i2z60.jpg",
  "https://files.catbox.moe/pwnini.jpg",
  "https://files.catbox.moe/5bx320.jpg",
  "https://files.catbox.moe/dcjcpw.jpg"
];

const getRandomIcono = () => iconos[Math.floor(Math.random() * iconos.length)];
const defaultSourceUrl = 'https://whatsapp.com/channel/0029VbB3kTn17En2oHroub0O';

const getSourceUrl = () => globalThis.redes || defaultSourceUrl;

const getRandomThumbnail = async (conn) => {
  const thumbnailUrl = getRandomIcono();

  try {
    const file = await conn.getFile(thumbnailUrl);
    if (file?.data && file?.mime?.startsWith('image/')) return { thumbnail: file.data };
  } catch (error) {
    console.error('Error downloading thumbnail for externalAdReply:', error);
  }

  return {};
};

const handler = async (type, conn, m, comando) => {
  const msg = {
    elite: `⟪ 𝚃𝚑𝚒𝚜 𝚌𝚘𝚖𝚖𝚊𝚗𝚍 𝚒𝚜 𝚏𝚘𝚛 𝚝𝚑𝚎 𝚎𝚕𝚒𝚝𝚎 𝚘𝚗𝚕𝚢 ⟫`,
    group: `⟪ 𝚃𝚑𝚒𝚜 𝚌𝚘𝚖𝚖𝚊𝚗𝚍 𝚘𝚗𝚕𝚢 𝚠𝚘𝚛𝚔𝚜 𝚒𝚗 𝚐𝚛𝚘𝚞𝚙𝚜 ⟫`,
    private: `⟪ 𝚃𝚑𝚒𝚜 𝚌𝚘𝚖𝚖𝚊𝚗𝚍 𝚘𝚗𝚕𝚢 𝚠𝚘𝚛𝚔𝚜 𝚒𝚗 𝚙𝚛𝚒𝚟𝚊𝚝𝚎 𝚌𝚑𝚊𝚝 ⟫`,
    botAdmin: `⟪ 𝙸 𝚗𝚎𝚎𝚍 𝚝𝚘 𝚋𝚎 𝚊 𝚐𝚛𝚘𝚞𝚙 𝚊𝚍𝚖𝚒𝚗 𝚝𝚘 𝚍𝚘 𝚝𝚑𝚊𝚝 ⟫`,
    restrict: `⟪ 𝚃𝚑𝚒𝚜 𝚌𝚘𝚖𝚖𝚊𝚗𝚍 𝚑𝚊𝚜 𝚋𝚎𝚎𝚗 𝚍𝚒𝚜𝚊𝚋𝚕𝚎𝚍 ⟫`
  }[type]

  if (msg) {
    const contextInfo = {
      mentionedJid: [m.sender],
      isForwarded: true,
      forwardingScore: 999,
      forwardedNewsletterMessageInfo: {
        newsletterJid,
        newsletterName,
        serverMessageId: -1
      }
    };

    return conn.reply(m.chat, msg, m, { contextInfo });
  }

  return true;
};

export default handler;
