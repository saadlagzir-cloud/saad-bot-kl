let handler = async (m, { conn }) => {
  try {
    await conn.relayMessage(m.chat, {
      botForwardedMessage: {
        message: {
          richResponseMessage: {
            messageType: 1,
            unifiedResponse: {
              data: Buffer.from(JSON.stringify({
                __typename: 'GenAIUnifiedResponse',
                response_id: 'test123',
                sections: [
                  {
                    __typename: 'GenAIUnifiedResponseSection',
                    view_model: {
                      __typename: 'GenAISingleLayoutViewModel',
                      primitive: {
                        __typename: 'GenAILabelPrimitive',
                        text: 'Hello goys',
                        variant: 'POSITIVE',
                        background_color_override: '#BBDEFBFF',
                        text_color_override: '#12304DFF'
                      }
                    }
                  }
                ]
              })).toString('base64')
            },
            contextInfo: {
              isForwarded: true,
              forwardOrigin: 4
            }
          }
        }
      }
    }, {})

    await conn.sendMessage(m.chat, { react: { text: '✅', key: m.key } })
  } catch (e) {
    console.error('[LABEL] error:', e)
    await m.reply('❌ ' + (e.message || e))
  }
}

handler.help = ['label']
handler.tags = ['main']
handler.command = /^(label|لابل)$/i

export default handler