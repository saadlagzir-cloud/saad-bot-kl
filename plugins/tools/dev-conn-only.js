// plugins/index/dev.js
// 𝐒𝐀𝐀𝐃 𝐁𝐎𝐓 - نسخة تعمل باستخدام conn فقط

import { randomUUID } from 'crypto';

const handler = async (m, { conn }) => {
  const responseId = randomUUID();
  const username = '4505cx';
  const profileImage = 'https://files.catbox.moe/p4dc39.jpg';
  const instagramUrl = `https://www.instagram.com/${username}/`;

  const content = {
    messageContextInfo: {
      deviceListMetadata: {},
      deviceListMetadataVersion: 2,
      botMetadata: {
        botResponseId: responseId
      }
    },
    botForwardedMessage: {
      message: {
        richResponseMessage: {
          messageType: 1,
          submessages: [],
          unifiedResponse: {
            data: Buffer.from(
              JSON.stringify({
                response_id: responseId,
                sections: [
                  {
                    view_model: {
                      primitives: [
                        {
                          title: '𝐒𝐀𝐀𝐃 𝐁𝐎𝐓',
                          subtitle: 'Saad Bot Developer',
                          secondary_subtitle: '𝐒𝐀𝐀𝐃 𝐁𝐎𝐓',
                          image: {
                            url: profileImage,
                            mime_type: 'image/jpeg'
                          },
                          entity_id: username,
                          entity_url: instagramUrl,
                          entity_type: 'WEBSITE',
                          action_type: 'OPEN_URL',
                          is_verified: true,
                          __typename: 'GenAICompactEntityPrimitive'
                        }
                      ],
                      __typename: 'GenAIActionRowLayoutViewModel'
                    }
                  },
                  {
                    view_model: {
                      primitives: [
                        {
                          type: 'HORIZONTAL_LINE',
                          __typename: 'GenAIDividerPrimitive'
                        }
                      ],
                      __typename: 'GenAIVStackLayoutViewModel'
                    }
                  },
                  {
                    view_model: {
                      primitives: [
                        {
                          __typename: 'GenAISpacerPrimitive'
                        },
                        {
                          text: '# {{social_entity_1}}See results{{/social_entity_1}}',
                          inline_entities: [
                            {
                              key: 'social_entity_1',
                              metadata: {
                                __typename: 'GenAISocialEntityItem',
                                entity_id: username,
                                entity_name: username,
                                entity_full_name: '𝐒𝐀𝐀𝐃 𝐁𝐎𝐓',
                                entity_picture_url: profileImage,
                                entity_url: instagramUrl,
                                entity_type: 'IG_PROFILE',
                                is_verified: true
                              }
                            }
                          ],
                          __typename: 'GenAIMarkdownTextUXPrimitive'
                        },
                        {
                          __typename: 'GenAISpacerPrimitive'
                        }
                      ],
                      __typename: 'GenAIActionRowLayoutViewModel'
                    }
                  }
                ]
              })
            ).toString('base64')
          },
          contextInfo: {
            isForwarded: true,
            forwardingScore: 1,
            forwardedAiBotMessageInfo: {
              botJid: conn.user?.id || '0@bot'
            },
            forwardOrigin: 4
          }
        }
      }
    }
  };

  try {
    await conn.relayMessage(
      m.chat,
      content,
      { messageId: responseId }
    );
  } catch (error) {
    console.error('[SAAD BOT DEV]', error);

    await conn.sendMessage(
      m.chat,
      {
        text:
          '*𝐒𝐀𝐀𝐃 𝐁𝐎𝐓*\n\n' +
          '👤 المطور: 𝐒𝐀𝐀𝐃 𝐁𝐎𝐓\n' +
          '🔗 المستخدم: @4505cx\n' +
          '🌐 Instagram: https://www.instagram.com/4505cx/'
      },
      { quoted: m }
    );
  }
};

handler.help = ['dev', 'developer'];
handler.tags = ['info'];
handler.command = /^(dev|developer)$/i;
handler.group = false;
handler.limit = false;

export default handler;
