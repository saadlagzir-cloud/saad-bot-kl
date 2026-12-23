// 𝐒𝐀𝐀𝐃 𝐁𝐎𝐓 - MUSE
// Created by Whomrx-gpt

const handler = async (m, { conn }) => {
  try {
    await conn.relayMessage(
      m.chat,
      {
        messageContextInfo: {
          messageSecret:
            "Te3+qURngxgg83qrOBxhr2bxftpDBUJOP2S8MjGSz+g=",

          botMetadata: {
            verificationMetadata: {
              proofs: [
                {
                  version: 1,
                  useCase: 1,
                  signature:
                    "TklYRUwuTWVzc2FnZUJ1aWxkZXJWNC44LVZlcmlmaWNhdGlvblNpZ25hdHVyZS5NZXRhZGF0YSBh84VCMGDb0A==",
                  certificateChain: [
                    "TklYRUwuTWVzc2FnZUJ1aWxkZXJWNC44LUNlcnRpZmljYXRlQ2hhaW4uTWV0YWRhdGH+0+qEOqOUS7aa4HTqlLyLgQoxFpwsaoNISNme8hLoLid/dEojKFfjgjYAt93z9EgjzZTJmggWNgkuN13XzchC56P1KYj07CtC2khUuzW/4f2EyJbb4mXFL/SS12RcSKtrPE0qb16jYjghI7JbuFBUjKYcL7e9MLQUoLae64I/LHAQMS0l9rYkxmvN31IWhKzBh6Yex6UVUnfvYHBhA+XR/9slL0GZD8tiypjoNg/8ymjQ1uk54I/uywINRH9b3emhLCcGsg+QIjB0Llt+j/tCZPRux7GHN889Z6G3cp4hGjlvZ35zPJz8/gfzXbMUBIJJQYRuv5zVvMsu/9UeRt6KLh/HI6j7jA0Kv/b1vWOvSVrYQ2y1OlucG8A1QxQhqYDGEp6kQBWHrrtDD7qVcVufX1lxHTa6TCQumm8KYfoktBDgdzhD/kNASYLSBv95RiBMNwhDEo097JfiNpc0ljW/v9eM8gDDSqPNLG3NiZpeXpWrTJ4f2iep2CZUgZOQkav3quc5o2Ipt3dGTeW4nE1ICTQTt9NlOkGMjcGNa1D12WKDTPp9L7hkbTR2Gy89g3auyis9hufsCPDFGJXCCZaw3WQIKYuiLomi2/mXW3OaG8icc1GnDvFpHmw4flaj1CEicQca2+S+dtpFrY/Ot/7RQBhFSf+4jvbZ7HQPcB2ks9Ydly9+yIK8oU6yBImZb4KHWP3YtwP+SryOD76MEYgfRcq3LJQsQsFh1zMZpdRIIAITnAS8XyKot2P29YCEydhceA3WJbIqoIVir5044MTCT0VUUjjohhYQSQojEne12jTuWYwT5uecrKb1Ki18TnZLUM089OiCnxds",
                    "TklYRUwuTWVzc2FnZUJ1aWxkZXJWNC44LUNlcnRpZmljYXRlQ2hhaW4uTWV0YWRhdGHJxuw1RAWXh9krAb1md16gmHLgjP4ndVvQzc60Xe224NKDKssoHaochU6cP05scCbRYgctqAA67APzgBpxonqyco95rXIxGOvfsJkjP9auEj+9FYIAZ+qYwqRUdlBj6rxC43B8s3xL6vKGEHStPCc1HfyT464ufd92b3xAXTC4BVzQonOnXprjQBb+ZZunW84HeXg2I5RQvlJkGpi652E/9akRCrGyFAOyT0ZfHqji+49JkGZjTPaP5a/3n1aISBJTDjHqfH6lB2Aszrfvm9FxvwFj5TsP7WG7g20RdVO7OGJxSpsgn8tULHJ8opBOdEmt1jn0K3GASVs/TzMX3F6UdKmuDSGb90O/WQgQQTy7NXxiitQaDrwKO5s2EZzY79Xe0gYP8uF4O4FxWSbnFmAM4YxZnKeFMOF+GUvquvSNXZh++8q1f4UKGz50NAYmAhRsSY223n4K7B+fsn5HvYq/c68jdDFxeW7FJYgSKGCVZlSZC7VVwiOyH0Vc8wVgOq/mcHOy9BSFwW3AJloGchNldfNCEqp5NBuguC3ch9SkF0VdQJt+HniICYuz29dqMfTVf14A2ucTmipHhndkXRyIQ4l9nrKKMZkhZnG3greuJhuPUrAny4WIWfBpqVGGBN5lVzCeM/NWXgNBu+D1adnn5bvMWcF4+w2zUpmy3oFEH6YVXxCkO1M+ht8Clo8Acp0WhJEnqbPTR5LUarYP4sf5id7CywEZW70DPUmDF9yfs8as61/+KPkrFWqhuzbBARu7h5d4A4lLlT/nFj+KISNIbHSrVzmhSeIkYH6yOgpJggoGbgdMNGFSAEr1ZocJ4LHZjU3fIyCXVyItRECMAOpUVsm6jsWo0l+XbSTMvIz4tR6LknAJrbxunExD25AXPv5an147TZx3jFvEMt+LbGlXMR2R5/ooZO1HuMvs9+0TtdKeCz9XCxfOAJIyQxlL4/HTZ4hQGFTNazoKaBO7fNiD3VS3JmJJY2fE/vmal9tUvuf9fK4PALS77nB1+5VpDsNqNrdRvsImR7GJ5+n+XZq5ZHeW6S1Mbiq1/4Cd2N6YUHbDwxQr+NEdyIqnQDPmx1fUWzM1BdqvvinDllrieSf3gbw2Egwe7VIEuA=="
                  ]
                }
              ]
            },

            unifiedResponseMutation: {
              mediaDetailsMetadataList: [
                {
                  id: "e52dcafb360583653fe71d192afbeade6ca1e4c271422505a4a6c39baa36485b",
                  highResMedia: {
                    fileSha256: "KLanmO9LZm6yo9Xe84kD207RIfY53leSTP5etYkyU04=",
                    mediaKey: "bEkI9d0DTF98RRbVqkXirIoOLByDpiVtzkGc+j285OI=",
                    fileEncSha256: "58cFKtQKRGrO+0xI9ShiqI9fLSRRchbEjnaaGiIO+/4=",
                    directPath: "/v/t62.7114-24/941592299_1728723732100363_8745692226862451666_n.enc?ccb=11-4&oh=01_Q5Aa6QFJNYH5eCzQYWBVEjq96IAx-H8-hR6cOszJ5pP8uOBNIg&oe=6B37710E&_nc_sid=5e03e0",
                    mediaKeyTimestamp: 1796206640,
                    mimetype: "audio/mpeg"
                  },
                  previewMedia: {
                    fileSha256: "KLanmO9LZm6yo9Xe84kD207RIfY53leSTP5etYkyU04=",
                    mediaKey: "bEkI9d0DTF98RRbVqkXirIoOLByDpiVtzkGc+j285OI=",
                    fileEncSha256: "58cFKtQKRGrO+0xI9ShiqI9fLSRRchbEjnaaGiIO+/4=",
                    directPath: "/v/t62.7114-24/941592299_1728723732100363_8745692226862451666_n.enc?ccb=11-4&oh=01_Q5Aa6QFJNYH5eCzQYWBVEjq96IAx-H8-hR6cOszJ5pP8uOBNIg&oe=6B37710E&_nc_sid=5e03e0",
                    mediaKeyTimestamp: 1796206640,
                    mimetype: "audio/mpeg"
                  }
                },
                {
                  id: "1da405c377fd44776a0fa535f5338abe012aaebffc1a528e7cc9ab379623122e",
                  highResMedia: {
                    fileSha256: "O8x88YTJsWB+tdE2UhlArmUjXU7xJevygYtIY7/5gp4=",
                    mediaKey: "hAHZ6b5Q1WB003PxVaJmnz+FJpPhfhJhZHG5OU2+e3o=",
                    fileEncSha256: "V8pI/Rodm39xm9g7k2wmnud2ZOvlA/6dPyvbYFotUug=",
                    directPath: "/v/t62.7114-24/813904351_1483071430443270_4526632660488435624_n.enc?ccb=11-4&oh=01_Q5Aa6QF-loEL1TuytEJ9NY4LTDyIYAu6JsTO_xbzb5jqZOiMag&oe=6B374F06&_nc_sid=5e03e0",
                    mediaKeyTimestamp: 1796206642,
                    mimetype: "audio/mpeg"
                  },
                  previewMedia: {
                    fileSha256: "O8x88YTJsWB+tdE2UhlArmUjXU7xJevygYtIY7/5gp4=",
                    mediaKey: "hAHZ6b5Q1WB003PxVaJmnz+FJpPhfhJhZHG5OU2+e3o=",
                    fileEncSha256: "V8pI/Rodm39xm9g7k2wmnud2ZOvlA/6dPyvbYFotUug=",
                    directPath: "/v/t62.7114-24/813904351_1483071430443270_4526632660488435624_n.enc?ccb=11-4&oh=01_Q5Aa6QF-loEL1TuytEJ9NY4LTDyIYAu6JsTO_xbzb5jqZOiMag&oe=6B374F06&_nc_sid=5e03e0",
                    mediaKeyTimestamp: 1796206642,
                    mimetype: "audio/mpeg"
                  }
                },
                {
                  id: "15fe4afa17d31303c7528e88d810d02507eb5ac406d8365c806f33aff0f10770",
                  highResMedia: {
                    fileSha256: "PMejzdaaInFywCAoDTwdYdOjS0wNgFC+ZqUVJhVbQqE=",
                    mediaKey: "CAElz9g27Re4cW7sR9gFBWQ/gLn2VsnIFp30Me1mXNM=",
                    fileEncSha256: "TtXM7aldTCqhkpKi3eqqYuJoxd2cAPVRWbIqixWxwDM=",
                    directPath: "/o1/v/t24/f2/m231/AQNUMzJkh9SSWGu8wou4j_yGaTstLZb_1l34Kff9msrynOFHobByX05TirVPGAJxFl4ZyA42foEMdUxCAYWRmLvPo4GPfWk57_ykytSFew?ccb=9-4&oh=01_Q5Aa6QF_q_P3GNZHtL--FZatjMJeHNwrGsueidrQg8QcwltJCw&oe=6B375917&_nc_sid=e6ed6c",
                    mediaKeyTimestamp: 1796206642,
                    mimetype: "image/jpeg"
                  },
                  previewMedia: {
                    fileSha256: "PMejzdaaInFywCAoDTwdYdOjS0wNgFC+ZqUVJhVbQqE=",
                    mediaKey: "CAElz9g27Re4cW7sR9gFBWQ/gLn2VsnIFp30Me1mXNM=",
                    fileEncSha256: "TtXM7aldTCqhkpKi3eqqYuJoxd2cAPVRWbIqixWxwDM=",
                    directPath: "/o1/v/t24/f2/m231/AQNUMzJkh9SSWGu8wou4j_yGaTstLZb_1l34Kff9msrynOFHobByX05TirVPGAJxFl4ZyA42foEMdUxCAYWRmLvPo4GPfWk57_ykytSFew?ccb=9-4&oh=01_Q5Aa6QF_q_P3GNZHtL--FZatjMJeHNwrGsueidrQg8QcwltJCw&oe=6B375917&_nc_sid=e6ed6c",
                    mediaKeyTimestamp: 1796206642,
                    mimetype: "image/jpeg"
                  }
                },
                {
                  id: "7d451efdb4f21194bb8182086e6a9adc4afc7ded7fd166cfc9749cc54ddeb19e",
                  highResMedia: {
                    fileSha256: "PMejzdaaInFywCAoDTwdYdOjS0wNgFC+ZqUVJhVbQqE=",
                    mediaKey: "4syojTH/euyKHLZJHaxhmaauTqBSRYdtogi733T1a/I=",
                    fileEncSha256: "1/Y9HFL3SbtlzGq3qap8njWeywr6Vz3CpaTUzVMvTGs=",
                    directPath: "/o1/v/t24/f2/m233/AQOJK77VfrltS-YZmY-tjgcW6MuEqPM_tCsfdn66q8GQrdTlkJ17-SSCv8mwYUmEqQGqU56yASYeRrPDeYucs4OLHQdFpSssj_Av12vjZg?ccb=9-4&oh=01_Q5Aa6QHunoM-8qbYChqk3x9akRsri6am2SyKhFK95MPM1ZhSMg&oe=6B3752B2&_nc_sid=e6ed6c",
                    mediaKeyTimestamp: 1796206643,
                    mimetype: "image/jpeg"
                  },
                  previewMedia: {
                    fileSha256: "PMejzdaaInFywCAoDTwdYdOjS0wNgFC+ZqUVJhVbQqE=",
                    mediaKey: "4syojTH/euyKHLZJHaxhmaauTqBSRYdtogi733T1a/I=",
                    fileEncSha256: "1/Y9HFL3SbtlzGq3qap8njWeywr6Vz3CpaTUzVMvTGs=",
                    directPath: "/o1/v/t24/f2/m233/AQOJK77VfrltS-YZmY-tjgcW6MuEqPM_tCsfdn66q8GQrdTlkJ17-SSCv8mwYUmEqQGqU56yASYeRrPDeYucs4OLHQdFpSssj_Av12vjZg?ccb=9-4&oh=01_Q5Aa6QHunoM-8qbYChqk3x9akRsri6am2SyKhFK95MPM1ZhSMg&oe=6B3752B2&_nc_sid=e6ed6c",
                    mediaKeyTimestamp: 1796206643,
                    mimetype: "image/jpeg"
                  }
                }
              ]
            }
          },

          limitSharingV2: {
            sharingLimited: false,
            trigger: 1,
            limitSharingSettingTimestamp: 1796206643536,
            initiatedByMe: true
          }
        },

        botForwardedMessage: {
          message: {
            richResponseMessage: {
              messageType: 1,
              unifiedResponse: {
                data: Buffer.from(
                  JSON.stringify({
                    response_id: "YjAg0P4qghJ4SI-C",
                    sections: [
                      {
                        view_model: {
                          __typename: "GenAISingleLayoutViewModel",
                          primitive: {
                            __typename: "GenAIMarkdownTextUXPrimitive",
                            text: "Audio: Date a Live — sweet ARMS"
                          }
                        }
                      },
                      {
                        view_model: {
                          __typename: "GenAISingleLayoutViewModel",
                          primitive: {
                            __typename: "GenAIMarkdownTextUXPrimitive",
                            text: "Podcast pilihan dari sweet ARMS."
                          }
                        }
                      },
                      {
                        view_model: {
                          __typename: "GenAISingleLayoutViewModel",
                          primitive: {
                            __typename: "GenAIMarkdownTextUXPrimitive",
                            text: "Audio: Trust in You"
                          }
                        }
                      }
                    ]
                  }),
                  "utf8"
                ).toString("base64")
              }
            }
          }
        }
      },
      {}
    );
  } catch (e) {
    console.error("[MUSE] error:", e);
    await m.reply("❌ " + (e.message || e));
  }
};

handler.help = ["muse"];
handler.tags = ["main"];
handler.command = /^(muse|jmuset|ميوز)$/i;

export default handler;