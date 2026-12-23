// 𝐒𝐀𝐀𝐃 𝐁𝐎𝐓 - 𝐒𝐄𝐑𝐕𝐄𝐑 𝐒𝐓𝐀𝐓𝐔𝐒
// English interactive menu for Baileys ES Modules.
// Command rows show only the command name and return only its command ID.

const baileysLib = await import('@whiskeysockets/baileys').catch(() => ({}));
const B = { ...(baileysLib.default || {}), ...baileysLib };
const { generateWAMessageFromContent, prepareWAMessageMedia } = B;

const BOT_NAME = '𝐒𝐀𝐀𝐃 𝐁𝐎𝐓 - 𝐒𝐄𝐑𝐕𝐄𝐑 𝐒𝐓𝐀𝐓𝐔𝐒';
const FOOTER = '𝐒𝐀𝐀𝐃 𝐁𝐎𝐓 • 𝐃𝐄𝐕𝐄𝐋𝐎𝐏𝐄𝐑 𝟒𝟓𝟎𝟓𝐜𝐱';
const MAX_ROWS = 99;
const VIDEO_COOLDOWN = 10 * 60 * 1000;
const videoSent = new Map();

const SECTIONS = {
  main: '🏠 𝐌𝐀𝐈𝐍',
  group: '👮 𝐆𝐑𝐎𝐔𝐏 𝐀𝐃𝐌𝐈𝐍',
  sticker: '🎨 𝐒𝐓𝐈𝐂𝐊𝐄𝐑',
  game: '🎮 𝐆𝐀𝐌𝐄𝐒',
  downloader: '📥 𝐃𝐎𝐖𝐍𝐋𝐎𝐀𝐃𝐄𝐑',
  tools: '🛠️ 𝐓𝐎𝐎𝐋𝐒',
  search: '🔎 𝐒𝐄𝐀𝐑𝐂𝐇',
  info: 'ℹ️ 𝐈𝐍𝐅𝐎',
  protection: '🛡️ 𝐏𝐑𝐎𝐓𝐄𝐂𝐓𝐈𝐎𝐍',
  database: '🗄️ 𝐃𝐀𝐓𝐀𝐁𝐀𝐒𝐄',
  owner: '👑 𝐎𝐖𝐍𝐄𝐑',
  saad: '⚡ 𝐒𝐀𝐀𝐃'
};

const ALIAS = { games: 'game' };
const normalizeTag = tag => ALIAS[String(tag).toLowerCase()] || String(tag).toLowerCase();

const getUptime = () => {
  const seconds = Math.floor(process.uptime());
  const pad = value => String(value).padStart(2, '0');
  return `${pad(Math.floor(seconds / 3600))}:${pad(Math.floor((seconds % 3600) / 60))}:${pad(seconds % 60)}`;
};

const getPing = m => {
  const timestamp = Number(m.messageTimestamp?.low ?? m.messageTimestamp ?? 0);
  const delay = Date.now() - timestamp * 1000;
  return timestamp && delay >= 0 && delay < 60000 ? `${delay}ms` : 'ONLINE';
};

const getNameSafe = async (conn, jid) => {
  try {
    const result = conn.getName(jid);
    const name = await Promise.resolve(result);
    return name || String(jid).split('@')[0];
  } catch {
    return String(jid).split('@')[0];
  }
};

const collectSections = prefix => {
  const sections = {};

  for (const plugin of Object.values(global.plugins || {})) {
    if (!plugin || plugin.disabled || !plugin.help || !plugin.tags) continue;

    const helps = (Array.isArray(plugin.help) ? plugin.help : [plugin.help])
      .filter(value => typeof value === 'string' && value.trim());

    if (!helps.length) continue;

    const firstHelp = helps[0].trim();
    const command = firstHelp
      .replace(/^[\/!#.$%&?+,;:*^~|\-]/, '')
      .split(/\s+/)[0];

    if (!command) continue;

    // The row title is intentionally only the command. No description is added.
    const item = {
      title: `${prefix}${command}`,
      id: `${prefix}${command}`
    };

    for (const rawTag of Array.isArray(plugin.tags) ? plugin.tags : [plugin.tags]) {
      const tag = normalizeTag(rawTag);
      if (!sections[tag]) sections[tag] = [];
      if (!sections[tag].some(row => row.id === item.id)) sections[tag].push(item);
    }
  }

  return sections;
};

const sectionLabel = tag => SECTIONS[tag] || `📂 𝐒𝐄𝐂𝐓𝐈𝐎𝐍: ${String(tag).toUpperCase()}`;

const orderedTags = sections => {
  const known = Object.keys(SECTIONS).filter(tag => sections[tag]);
  const extra = Object.keys(sections).filter(tag => !SECTIONS[tag]).sort();
  return [...known, ...extra];
};

const sendInteractive = async (conn, m, { body, footer, buttons }) => {
  let header;
  const image = global.saadProfileImage;

  if (/^https?:\/\//i.test(image || '') && typeof prepareWAMessageMedia === 'function') {
    try {
      const media = await prepareWAMessageMedia(
        { image: { url: image } },
        { upload: conn.waUploadToServer }
      );
      header = {
        title: '',
        hasMediaAttachment: true,
        imageMessage: media.imageMessage
      };
    } catch (error) {
      console.error('[SAAD MENU] Image skipped:', error.message);
    }
  }

  const build = withHeader => generateWAMessageFromContent(
    m.chat,
    {
      viewOnceMessage: {
        message: {
          interactiveMessage: {
            ...(withHeader && header ? { header } : {}),
            body: { text: body },
            footer: { text: footer },
            nativeFlowMessage: {
              buttons,
              messageParamsJson: ''
            }
          }
        }
      }
    },
    {
      userJid: conn.user?.jid || conn.user?.id,
      quoted: m
    }
  );

  try {
    const message = build(true);
    await conn.relayMessage(m.chat, message.message, {
      messageId: message.key.id
    });
  } catch (error) {
    console.error('[SAAD MENU] Interactive message failed:', error.message);
    if (!header) throw error;

    const message = build(false);
    await conn.relayMessage(m.chat, message.message, {
      messageId: message.key.id
    });
  }
};

const handler = async (m, { conn, args, usedPrefix, command }) => {
  try {
    const prefix = usedPrefix || '.';
    const sections = collectSections(prefix);
    const currentCommand = String(command || '').toLowerCase();

    // Section command: selecting a command sends only its command ID.
    if (currentCommand === 'saadsec') {
      const tag = normalizeTag(args?.[0] || '');
      const list = sections[tag];

      if (!list?.length) {
        return m.reply(`╭━━〔 ${BOT_NAME} 〕━━╮\n│ ❌ 𝐒𝐄𝐂𝐓𝐈𝐎𝐍 𝐍𝐎𝐓 𝐅𝐎𝐔𝐍𝐃\n╰━━━━━━━━━━━━━━━━━━╯`);
      }

      const rows = list.slice(0, MAX_ROWS).map(row => ({
        // Only title and id are sent. No description is included.
        title: row.title.slice(0, 72),
        id: row.id
      }));

      const body =
        `╭━━〔 ${BOT_NAME} 〕━━╮\n` +
        `│ ${sectionLabel(tag)}\n` +
        `│ 📊 𝐂𝐎𝐌𝐌𝐀𝐍𝐃𝐒: ${list.length}\n` +
        `│\n` +
        `│ 𝐒𝐄𝐋𝐄𝐂𝐓 𝐀 𝐂𝐎𝐌𝐌𝐀𝐍𝐃\n` +
        `╰━━━━━━━━━━━━━━━━━━╯`;

      return sendInteractive(conn, m, {
        body,
        footer: FOOTER,
        buttons: [
          {
            name: 'single_select',
            buttonParamsJson: JSON.stringify({
              title: '𝐂𝐎𝐌𝐌𝐀𝐍𝐃𝐒',
              sections: [{
                title: `${sectionLabel(tag)} (1-${rows.length})`.slice(0, 24),
                rows
              }]
            })
          },
          {
            name: 'quick_reply',
            buttonParamsJson: JSON.stringify({
              display_text: '↩️ 𝐁𝐀𝐂𝐊',
              id: `${prefix}menu`
            })
          }
        ]
      });
    }

    const sender = String(m.sender || '');
    const user = await getNameSafe(conn, sender);
    const now = new Date();
    const date = now.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
    const time = now.toLocaleTimeString('en-US');
    const totalCommands = new Set(
      Object.values(sections).flat().map(row => row.id)
    ).size;

    const body =
      `╭━━〔 ${BOT_NAME} 〕━━╮\n` +
      `│ ⚡ 𝐒𝐘𝐒𝐓𝐄𝐌 𝐒𝐓𝐀𝐓𝐔𝐒\n` +
      `│\n` +
      `│ 👤 𝐔𝐒𝐄𝐑: ${user}\n` +
      `│ 📱 𝐍𝐔𝐌𝐁𝐄𝐑: ${sender.split('@')[0]}\n` +
      `│ 📡 𝐏𝐈𝐍𝐆: ${getPing(m)}\n` +
      `│ ⏱ 𝐔𝐏𝐓𝐈𝐌𝐄: ${getUptime()}\n` +
      `│ 📅 𝐃𝐀𝐓𝐄: ${date}\n` +
      `│ 🕒 𝐓𝐈𝐌𝐄: ${time}\n` +
      `│ 🧩 𝐂𝐎𝐌𝐌𝐀𝐍𝐃𝐒: ${totalCommands}\n` +
      `│\n` +
      `│ 🔮 𝐒𝐄𝐋𝐄𝐂𝐓 𝐀 𝐒𝐄𝐂𝐓𝐈𝐎𝐍\n` +
      `╰━━━━━━━━━━━━━━━━━━╯`;

    await conn.sendMessage(m.chat, {
      react: { text: '⚡', key: m.key }
    }).catch(() => {});

    const tags = orderedTags(sections);
    const rows = tags.slice(0, MAX_ROWS).map(tag => ({
      title: sectionLabel(tag).slice(0, 72),
      id: `${prefix}saadsec ${tag}`
      // No description: the selection returns only the command ID.
    }));

    const buttons = [];
    if (rows.length) {
      buttons.push({
        name: 'single_select',
        buttonParamsJson: JSON.stringify({
          title: '𝐒𝐄𝐂𝐓𝐈𝐎𝐍𝐒',
          sections: [{ title: '⚡ 𝐒𝐀𝐀𝐃 𝐁𝐎𝐓', rows }]
        })
      });
    }

    buttons.push({
      name: 'quick_reply',
      buttonParamsJson: JSON.stringify({
        display_text: '🤖 𝐈𝐍𝐒𝐓𝐀𝐋𝐋 𝐌𝐎𝐃𝐔𝐋𝐄',
        id: `${prefix}install`
      })
    });

    await sendInteractive(conn, m, {
      body,
      footer: FOOTER,
      buttons
    });

    const video = global.saadMenuVideo;
    const lastSent = videoSent.get(m.chat) || 0;

    if (
      /^https?:\/\//i.test(video || '') &&
      Date.now() - lastSent > VIDEO_COOLDOWN
    ) {
      videoSent.set(m.chat, Date.now());
      await conn.sendMessage(
        m.chat,
        {
          video: { url: video },
          mimetype: 'video/mp4',
          ptv: true
        },
        { quoted: m }
      ).catch(() => {});
    }
  } catch (error) {
    console.error('[SAAD MENU] Error:', error);
    return m.reply(`❌ 𝐌𝐄𝐍𝐔 𝐄𝐑𝐑𝐎𝐑:\n${error.message || error}`);
  }
};

handler.help = ['menu', 'commands'];
handler.tags = ['main'];
handler.command = /^(اوامر|الاوامر|orders|menu|help|القائمة|منيو|saadsec)$/i;

export default handler;
