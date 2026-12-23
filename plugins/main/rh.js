// 𝐒𝐀𝐀𝐃 𝐁𝐎𝐓 - 𝐑𝐈𝐂𝐇 𝐑𝐄𝐒𝐏𝐎𝐍𝐒𝐄 (image inside card as first section)

const DEFAULT_SECRET = 'v/3VN8Gfr2dbKzgt1GKDEU7ovyYW+nswh4Duwq6KDuU=';

const IMAGE_PREVIEW = 'https://cdn.ornzora.eu.cc/f4ec8425-c846-4937-b838-9291bf0514e2-FIORA.jpg';
const IMAGE_FULL    = 'https://cdn.ornzora.eu.cc/2fa0763e-011f-4d18-b69b-32dd24282393-FIORA.jpg';

const uuid = () => {
  try {
    const c = globalThis.crypto;
    if (c && typeof c.randomUUID === 'function') return c.randomUUID();
  } catch {}
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, ch => {
    const r = (Math.random() * 16) | 0;
    const v = ch === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
};

const buildRichResponse = (config = {}) => ({
  response_id: config.responseId || uuid(),
  sections: config.sections || []
});

const textSection = text => ({
  view_model: {
    primitive: { __typename: 'FOATextPrimitive', text },
    __typename: 'GenAISingleLayoutViewModel'
  }
});

const markdownSection = text => ({
  view_model: {
    primitive: { text, __typename: 'GenAIMarkdownTextUXPrimitive' },
    __typename: 'GenAISingleLayoutViewModel'
  }
});

const imageSection = (previewUrl, fullUrl = previewUrl, mime = 'image/jpeg') => ({
  view_model: {
    primitive: {
      __typename: 'GenAIImagePrimitive',
      preview_image: {
        __typename: 'GenAIMediaItem',
        mime_type: mime,
        url: previewUrl
      },
      full_image: {
        __typename: 'GenAIMediaItem',
        mime_type: mime,
        url: fullUrl
      }
    },
    __typename: 'GenAISingleLayoutViewModel'
  }
});

const widgetCardSection = (title, ctas) => ({
  view_model: {
    primitives: [
      {
        __typename: 'GenAI3PExtWidgetPrimitive',
        header: { __typename: 'GenAI3PExtWidgetStandardHeader', title },
        body: {
          __typename: 'GenAI3PExtCalendarEventList',
          sections: [],
          ctas: ctas.map((cta, idx) => ({
            __typename: 'GenAI3PExtWidgetCTA',
            label: cta.label,
            state: 'PENDING',
            kind: 'OTHER',
            tool_call_id: cta.toolCallId || String(idx),
            toast: {
              __typename: 'GenAI3PExtWidgetToast',
              label: cta.toast || cta.label
            }
          }))
        }
      }
    ],
    __typename: 'GenAIHScrollLayoutViewModel'
  }
});

const footerLinksSection = links => ({
  view_model: {
    primitives: links.map(l => ({
      __typename: 'GenAIFooterActionPrimitive',
      cta_text: l.text,
      cta_type: 'OPEN_URL',
      cta_url: l.url
    })),
    __typename: 'GenAIHScrollLayoutViewModel'
  }
});

const sendRichResponse = async (conn, m, config = {}) => {
  const payload = buildRichResponse(config);
  const dataB64 = Buffer.from(JSON.stringify(payload)).toString('base64');
  const secret = config.secret || DEFAULT_SECRET;

  const message = {
    messageContextInfo: { messageSecret: secret },
    botForwardedMessage: {
      message: {
        richResponseMessage: {
          messageType: 1,
          unifiedResponse: { data: dataB64 },
          contextInfo: {
            forwardingScore: 1,
            isForwarded: true,
            forwardOrigin: 4
          }
        }
      }
    }
  };

  return conn.relayMessage(m.chat, message, {
    messageId: m.key?.id ? `${m.key.id}-RICH` : undefined
  });
};

// ---- Plugin handler ----

const handler = async (m, { conn }) => {
  try {
    await sendRichResponse(conn, m, {
      sections: [
        // الصورة أول شيء داخل الكارد
        imageSection(IMAGE_PREVIEW, IMAGE_FULL),
        textSection('# let me know~'),
        markdownSection('im here~'),
        widgetCardSection('LIST-X', [
          { label: 'menu',    toolCallId: '00', toast: 'NIX' },
          { label: 'profile', toolCallId: '01', toast: 'NIX' },
          { label: 'script',  toolCallId: '02', toast: 'NIX' }
        ]),
        widgetCardSection('NX-T', [
          { label: 'NIXCODE', toolCallId: '10', toast: 'NIX' },
          { label: 'NIXEL',   toolCallId: '11', toast: 'NIX' },
          { label: 'FIORA',   toolCallId: '12', toast: 'NIX' }
        ]),
        footerLinksSection([
          { text: 'WhatsApp Group',   url: 'https://chat.whatsapp.com/J7OzqKB7Bl2AGIcNEYsdch?s=cl&p=a&ilr=0' },
          { text: 'WhatsApp Channel', url: 'https://whatsapp.com/channel/0029Vb9DhLNBfxo8xIU22K2p' }
        ])
      ]
    });
  } catch (e) {
    console.error('[RICH] error:', e);
    await m.reply('❌ ' + (e.message || e));
  }
};

handler.help = ['rich', 'fiora'];
handler.tags = ['main'];
handler.command = /^(rich|fiora|ريتش)$/i;

export default handler;