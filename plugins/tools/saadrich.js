// ╭━━〔 𝐒𝐀𝐀𝐃 𝐁𝐎𝐓 〕━━╮
// │ PLUGIN : RICH CARD (IMAGE + GROUP BUTTON)
// ╰━━━━━━━━━━━━━━━━━━╯
// المسار: plugins/index/tools/saadrich.js
// الأمر: .saadrich | .بطاقة_القروب
//
// يرسل رسالة "Rich Response" (صيغة Meta AI): صورة كبيرة + زر "Group" يفتح رابط قروبك.
// الصورة: global.saadProfileImage إن وُجد، وإلا نفس رابط الصورة الأصلي في كودك.
// الرابط: global.saadGroupUrl (يُضبط بـ .ضبط_رابط group <رابط>)
//
// تحذير: هذه الصيغة غير رسمية (تعتمد على بنية داخلية لواتساب)، وقد لا تظهر على بعض النسخ
//        أو تتوقف بعد تحديث. لذلك يوجد بديل تلقائي: صورة عادية مع الرابط.

const BOT_NAME = '𝐒𝐀𝐀𝐃 𝐁𝐎𝐓';
const DEFAULT_IMAGE = 'https://zeno.x-host.site/image/ip'; // الرابط الأصلي من كودك (يُضاف إليه ?t=الوقت)
const DEFAULT_GROUP = 'https://chat.whatsapp.com/G1RxSCWaAgF893udylbZIH?s=cl&p=a&iam=2';

const isUrl = (u) => /^https?:\/\/\S+$/i.test(u || '');

const buildPayload = ({ image, group }) => {
  const now = Date.now();
  const imageUrl = image.includes('?') ? image : `${image}?t=${now}`;
  const sections = [
    {
      __typename: 'GenAIUnifiedResponseSection',
      view_model: {
        __typename: 'GenAISingleLayoutViewModel',
        primitive: {
          media: { url: imageUrl, mime_type: 'image/png', width: 1200, height: 600 },
          imagine_type: 'IMAGE',
          status: { status: 'READY' },
          __typename: 'GenAIImaginePrimitive'
        }
      }
    }
  ];
  if (group) {
    sections.push({
      __typename: 'GenAIUnifiedResponseSection',
      view_model: {
        __typename: 'GenAISingleLayoutViewModel',
        primitive: {
          __typename: 'GenAIFooterActionPrimitive',
          cta_text: `${BOT_NAME} Group`,
          cta_type: 'OPEN_URL',
          cta_url: group
        }
      }
    });
  }
  return { __typename: 'GenAIUnifiedResponse', response_id: `saad-${now}`, sections };
};

const handler = async (m, { conn }) => {
  const image = isUrl(global.saadProfileImage) ? global.saadProfileImage : DEFAULT_IMAGE;
  const group = isUrl(global.saadGroupUrl) ? global.saadGroupUrl : DEFAULT_GROUP;

  const messageId =
    typeof conn.generateMessageIDV2 === 'function'
      ? conn.generateMessageIDV2(m.chat)
      : `SAAD-${Date.now().toString(36).toUpperCase()}`;

  try {
    await conn.relayMessage(
      m.chat,
      {
        botForwardedMessage: {
          message: {
            richResponseMessage: {
              submessages: [],
              messageType: 1,
              unifiedResponse: {
                data: Buffer.from(JSON.stringify(buildPayload({ image, group })))
              },
              contextInfo: {
                mentionedJid: [],
                groupMentions: [],
                statusAttributions: [],
                experienceIds: [],
                forwardingScore: 1,
                isForwarded: true,
                forwardOrigin: 4
              }
            }
          },
          contextInfo: { mentionedJid: [] }
        }
      },
      { messageId }
    );

    await conn.sendMessage(m.chat, { react: { text: '✅', key: m.key } });
  } catch (error) {
    console.error('[SAAD RICH CARD]', error);
    // بديل عادي إذا رفض Baileys/واتساب الصيغة
    try {
      await conn.sendMessage(
        m.chat,
        { image: { url: image }, caption: `╭━━〔 ${BOT_NAME} 〕━━╮\n│ 👥 Group\n│ ${group}\n╰━━━━━━━━━━━━━━━━━━╯` },
        { quoted: m }
      );
    } catch {
      await m.reply(`╭━━〔 ${BOT_NAME} 〕━━╮\n│ 👥 ${group}\n╰━━━━━━━━━━━━━━━━━━╯`);
    }
  }
};

handler.help = ['saadrich', 'بطاقة_القروب'];
handler.tags = ['tools'];
handler.command = /^(saadrich|بطاقة_القروب)$/i;

export default handler;