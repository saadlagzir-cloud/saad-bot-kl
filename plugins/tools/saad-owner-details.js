// 𝐒𝐀𝐀𝐃 𝐁𝐎𝐓 — Owner Details Interactive Card
// ES Module / Baileys

const BOT_NAME = '𝐒𝐀𝐀𝐃 𝐁𝐎𝐓';
const DISPLAY_NAME = 'Dohua';

const handler = async (m, { conn }) => {
  const messageId = typeof conn.generateMessageIDV2 === 'function'
    ? conn.generateMessageIDV2(m.chat)
    : `SAAD-OWNER-${Date.now().toString(36).toUpperCase()}`;

  const bookingParams = {
    icon: 'default',
    start_datetime: new Date().toISOString(),
    end_datetime: new Date(Date.now() + 10 * 60 * 1000).toISOString(),
    location: 'Morocco',
    description:
      `Name: ${DISPLAY_NAME}\n` +
      `Bot: ${BOT_NAME}\n` +
      'Rights: All Rights Reserved',
    display_text: 'More Owner Information',
    display_content: {
      display_language: 'English',
      display_meeting_type: 'Bot Information',
      display_bottom_sheet_header: `${BOT_NAME} • OWNER DETAILS`,
      display_add_to_calendar_cta_text: 'CALENDAR',
      display_manage_booking_cta_text: 'INFO',
      display_manage_booking_not_supported_text: `${BOT_NAME} © 2026`,
      display_read_more: 'READ MORE'
    }
  };

  try {
    await conn.relayMessage(
      m.chat,
      {
        interactiveMessage: {
          header: {
            title: '𝗢 𝗪 𝗡 𝗘 𝗥   ◦   𝗗 𝗘 𝗧 𝗔 𝗜 𝗟 𝗦'
          },
          body: {
            text:
              `*乂  𝗢 𝗪 𝗡 𝗘 𝗥     ◦     𝗜 𝗡 𝗙 𝗢*\n\n` +
              `✧ Name :\n      ◦ ${DISPLAY_NAME}\n\n` +
              `✧ Message :\n` +
              `      ◦ Welcome to ${BOT_NAME}. This bot is built to provide a clean, fast and reliable WhatsApp experience.\n\n` +
              `✧ Rights :\n` +
              `      ◦ © 2026 ${BOT_NAME}\n` +
              `      ◦ All Rights Reserved`
          },
          footer: {
            text: `© 2026 ${BOT_NAME} • ${DISPLAY_NAME}`
          },
          nativeFlowMessage: {
            buttons: [
              {
                name: 'booking_confirmation',
                buttonParamsJson: JSON.stringify(bookingParams)
              }
            ],
            messageParamsJson: ''
          },
          contextInfo: {
            mentionedJid: [],
            groupMentions: [],
            statusAttributions: []
          }
        }
      },
      { messageId }
    );

    await conn.sendMessage(m.chat, {
      react: {
        text: '✅',
        key: m.key
      }
    });
  } catch (error) {
    console.error('[SAAD OWNER DETAILS]', error);

    await conn.sendMessage(
      m.chat,
      {
        text:
          `╭━━〔 ${BOT_NAME} 〕━━╮\n` +
          `│ Owner: ${DISPLAY_NAME}\n` +
          '│ The interactive card could not be sent\n' +
          '│ on this version of Baileys.\n' +
          '╰━━━━━━━━━━━━━━━━━━╯'
      },
      { quoted: m }
    );
  }
};

handler.help = ['saadowner', 'مالك-سعد'];
handler.tags = ['info', 'main'];
handler.command = /^(saadowner|مالك-سعد|dohua)$/i;
handler.group = false;
handler.limit = false;

export default handler;
