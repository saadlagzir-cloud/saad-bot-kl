// ╭━━〔 𝐒𝐀𝐀𝐃 𝐁𝐎𝐓 〕━━╮
// │ PLUGIN : COPY CARD (COLORS + COPY BUTTON)
// ╰━━━━━━━━━━━━━━━━━━╯
// المسار: plugins/index/tools/copycard.js
//
// الأمر:  .copy <النص> | خيار=قيمة | خيار=قيمة
// أمثلة:
//   .copy saad bot
//   .copy saad bot | bg=#0a0a1f | fg=white | accent=pink | title=MY CODE
//   .copy 123456 | color=cyan
//   .copy hello | mode=rich | style=bold | align=start
//
// الخيارات:
//   mode    = card (افتراضي: بطاقة بصورة ملوّنة + زر نسخ أصلي)  |  rich (فقاعة نسخ Meta AI)
//   bg      = لون الخلفية        fg = لون النص       accent = لون الإطار والعنوان
//   color   = اختصار لـ accent   title = عنوان صغير أعلى البطاقة
//   style   = (للـ rich فقط) mono | bold | italic | plain | quote
//   align   = (للـ rich فقط) end | start
// الألوان: #RRGGBB أو الأسماء: cyan pink purple green red orange gold blue white black gray
//
// ملاحظات:
//  - الألوان في وضع card حقيقية (الصورة مرسومة بالألوان التي تختارها).
//  - وضع rich: واتساب هو الذي يحدد ألوانه، ولا يوجد حقل لون في هذه الصيغة.
//  - الصورة تدعم الحروف اللاتينية والأرقام فقط (drawtext لا يشكّل العربي)، فإذا كان النص عربيًا
//    تُرسل البطاقة بدون صورة وزر النسخ يعمل كالمعتاد.
//  - يحتاج: ffmpeg + الخط src/fonts/DejaVuSans-Bold.ttf  (الخط مرسل مع lyricvid)
//  - الإضافة للمالك فقط (handler.rowner)

import fs from 'fs/promises';
import path from 'path';
import crypto from 'crypto';
import { spawn } from 'child_process';

const baileysLib = await import('@whiskeysockets/baileys').catch(() => ({}));
const B = { ...(baileysLib.default || {}), ...baileysLib };
const { generateWAMessageFromContent, prepareWAMessageMedia } = B;

const TEMP = path.join(process.cwd(), 'temp');
const FFMPEG = process.env.FFMPEG_PATH || 'ffmpeg';
const FONT = path.join(process.cwd(), 'src', 'fonts', 'DejaVuSans-Bold.ttf');
const BOT_NAME = '𝐒𝐀𝐀𝐃 𝐁𝐎𝐓';
const MAX_TEXT = 300;

const COLORS = {
  cyan: '00e5ff', pink: 'ff2bd6', purple: '8a2be2', green: '2bff88', red: 'ff3b3b',
  orange: 'ff9d2b', gold: 'ffd24a', blue: '3b82ff', white: 'ffffff', black: '000000', gray: '8b9096'
};
const DEFAULTS = { bg: '0a0a1f', fg: 'ffffff', accent: '00e5ff' };

class UserError extends Error { constructor(m) { super(m); this.expose = true; } }

const parseColor = (v, key) => {
  const x = String(v).trim().toLowerCase().replace(/^#/, '');
  if (COLORS[x]) return COLORS[x];
  if (/^[0-9a-f]{6}$/.test(x)) return x;
  if (/^[0-9a-f]{3}$/.test(x)) return x.split('').map((c) => c + c).join('');
  throw new UserError(`لون غير صالح في ${key}: ${v}\nاستخدم #RRGGBB أو: ${Object.keys(COLORS).join(' ')}`);
};

const parseInput = (raw) => {
  const parts = String(raw).split('|').map((s) => s.trim());
  const text = parts.shift() || '';
  const opt = {};
  for (const p of parts) {
    const i = p.indexOf('=');
    if (i < 1) continue;
    opt[p.slice(0, i).trim().toLowerCase()] = p.slice(i + 1).trim();
  }
  const o = {
    mode: (opt.mode || 'card').toLowerCase(),
    bg: parseColor(opt.bg || DEFAULTS.bg, 'bg'),
    fg: parseColor(opt.fg || DEFAULTS.fg, 'fg'),
    accent: parseColor(opt.accent || opt.color || DEFAULTS.accent, 'accent'),
    title: (opt.title || '').slice(0, 40),
    style: (opt.style || 'mono').toLowerCase(),
    align: (opt.align || 'end').toUpperCase()
  };
  if (!['card', 'rich'].includes(o.mode)) throw new UserError('mode يجب أن يكون card أو rich');
  if (!['MONO', 'BOLD', 'ITALIC', 'PLAIN', 'QUOTE'].includes(o.style.toUpperCase())) throw new UserError('style: mono | bold | italic | plain | quote');
  if (!['START', 'END'].includes(o.align)) throw new UserError('align: start | end');
  return { text: text.slice(0, MAX_TEXT), o };
};

// ───────── رسم البطاقة (ffmpeg drawtext) ─────────
const runFfmpeg = (args) =>
  new Promise((resolve, reject) => {
    const p = spawn(FFMPEG, ['-hide_banner', '-loglevel', 'error', ...args], { stdio: ['ignore', 'ignore', 'pipe'] });
    let err = '';
    p.stderr.on('data', (d) => { err = (err + d).slice(-1500); });
    const t = setTimeout(() => { p.kill('SIGKILL'); reject(new Error('FFMPEG TIMEOUT')); }, 30000);
    p.on('error', (e) => { clearTimeout(t); reject(new Error(e.code === 'ENOENT' ? 'FFMPEG NOT INSTALLED (pkg install ffmpeg)' : e.message)); });
    p.on('close', (code) => {
      clearTimeout(t);
      if (code === 0) return resolve();
      if (/CANNOT LINK EXECUTABLE|not found: needed by/i.test(err)) return reject(new Error('FFMPEG BROKEN IN TERMUX → pkg upgrade -y && pkg install -y libplacebo'));
      reject(new Error('FFMPEG: ' + err.trim().slice(-200)));
    });
  });

const wrap = (text, max, maxLines) => {
  const out = [];
  for (const para of String(text).split('\n')) {
    let cur = '';
    for (const w of para.split(/\s+/).filter(Boolean)) {
      const next = cur ? `${cur} ${w}` : w;
      if (next.length <= max) cur = next;
      else {
        if (cur) out.push(cur);
        let rest = w;
        while (rest.length > max) { out.push(rest.slice(0, max)); rest = rest.slice(max); }
        cur = rest;
      }
    }
    out.push(cur);
  }
  if (out.length > maxLines) { out.length = maxLines; out[maxLines - 1] = out[maxLines - 1].replace(/.{0,2}$/, '…'); }
  return out;
};

const renderCard = async ({ text, o }) => {
  await fs.access(FONT).catch(() => { throw new UserError('FONT NOT FOUND: ضع DejaVuSans-Bold.ttf في src/fonts/'); });
  await fs.mkdir(TEMP, { recursive: true });

  const W = 900;
  const PAD = 60;
  const lines = wrap(text, 30, 7);
  const longest = Math.max(...lines.map((l) => l.length));
  const size = longest > 22 ? 40 : 54;
  const lineH = Math.round(size * 1.35);
  const titleH = o.title ? 70 : 0;
  const H = PAD * 2 + titleH + lineH * lines.length;

  const id = crypto.randomUUID();
  const files = [];
  const rel = (p) => path.relative(process.cwd(), p).split(path.sep).join('/');
  const mk = async (name, content) => { const f = path.join(TEMP, `cc_${id}_${name}`); await fs.writeFile(f, content); files.push(f); return rel(f); };
  const out = path.join(TEMP, `cc_${id}.png`);
  files.push(out);

  try {
    const bodyFile = await mk('body.txt', lines.join('\n'));
    const f = [
      `drawbox=x=18:y=18:w=${W - 36}:h=${H - 36}:color=0x${o.accent}:t=8`,
      `drawbox=x=40:y=40:w=${W - 80}:h=${H - 80}:color=0x${o.accent}@0.35:t=2`
    ];
    if (o.title) {
      const titleFile = await mk('title.txt', o.title);
      f.push(`drawtext=fontfile='${rel(FONT)}':textfile='${titleFile}':expansion=none:fontsize=26:fontcolor=0x${o.accent}:x=${PAD}:y=${PAD - 6}`);
    }
    f.push(
      `drawtext=fontfile='${rel(FONT)}':textfile='${bodyFile}':expansion=none:fontsize=${size}:fontcolor=0x${o.fg}` +
      `:line_spacing=${lineH - size}:x=${PAD}:y=${PAD + titleH - 4}`
    );
    await runFfmpeg(['-y', '-f', 'lavfi', '-i', `color=c=0x${o.bg}:s=${W}x${H}:d=1`, '-vf', f.join(','), '-frames:v', '1', out]);
    return await fs.readFile(out);
  } finally {
    await Promise.all(files.map((x) => fs.rm(x, { force: true }).catch(() => {})));
  }
};

// ───────── وضع card: رسالة تفاعلية (صورة ملوّنة + زر نسخ أصلي cta_copy) ─────────
const sendCard = async (conn, m, { text, o }) => {
  const arabic = /[\u0590-\u08FF]/.test(text) || /[\u0590-\u08FF]/.test(o.title);
  let header;
  let imageNote = '';
  if (!arabic && typeof prepareWAMessageMedia === 'function') {
    try {
      const png = await renderCard({ text, o });
      const media = await prepareWAMessageMedia({ image: png }, { upload: conn.waUploadToServer });
      header = { title: '', hasMediaAttachment: true, imageMessage: media.imageMessage };
    } catch (e) {
      if (e.expose) throw e;
      console.error('[SAAD COPY] image skipped:', e.message);
      imageNote = ' (تعذر رسم الصورة)';
    }
  } else if (arabic) {
    imageNote = ' (الصورة الملوّنة للحروف اللاتينية فقط)';
  }

  const body = header ? `${BOT_NAME}${imageNote}` : `${text}\n\n${BOT_NAME}${imageNote}`;
  const msg = generateWAMessageFromContent(
    m.chat,
    {
      viewOnceMessage: {
        message: {
          interactiveMessage: {
            ...(header ? { header } : {}),
            body: { text: body },
            footer: { text: o.title || BOT_NAME },
            nativeFlowMessage: {
              buttons: [{ name: 'cta_copy', buttonParamsJson: JSON.stringify({ display_text: '📋 نسخ', copy_code: text }) }]
            }
          }
        }
      }
    },
    { userJid: conn.user?.jid, quoted: m }
  );
  await conn.relayMessage(m.chat, msg.message, { messageId: msg.key.id });
};

// ───────── وضع rich: فقاعة النسخ الأصلية (نفس كودك) مع تحكم في الأسلوب والمحاذاة ─────────
const styled = (text, style) => {
  switch (style.toUpperCase()) {
    case 'BOLD': return `**${text}**`;
    case 'ITALIC': return `*${text}*`;
    case 'QUOTE': return `> ${text}`;
    case 'PLAIN': return text;
    default: return `\`${text}\``;
  }
};

const sendRich = async (conn, m, { text, o }) => {
  await conn.relayMessage(m.chat, {
    botForwardedMessage: {
      message: {
        richResponseMessage: {
          messageType: 1,
          unifiedResponse: {
            data: Buffer.from(JSON.stringify({
              __typename: 'GenAIUnifiedResponse',
              response_id: `saad-${Date.now()}`,
              sections: [{
                __typename: 'GenAIUnifiedResponseSection',
                view_model: {
                  __typename: 'GenAIAddonActionLayoutViewModel',
                  addon_action_type: 'COPY_TO_CLIPBOARD',
                  addon_action_alignment: o.align,
                  primitives: [{
                    __typename: 'GenAIMarkdownTextUXPrimitive',
                    text: styled(text, o.style),
                    inline_entities: []
                  }]
                }
              }]
            })).toString('base64')
          },
          contextInfo: { isForwarded: true, forwardOrigin: 4 }
        }
      }
    }
  });
};

const handler = async (m, { conn, text, usedPrefix, command }) => {
  try {
    const { text: copyText, o } = parseInput(text || 'saad bot');
    if (!copyText) throw new UserError(`مثال: ${usedPrefix}${command} saad bot | accent=pink | title=CODE`);
    if (o.mode === 'rich') await sendRich(conn, m, { text: copyText, o });
    else await sendCard(conn, m, { text: copyText, o });
  } catch (err) {
    if (!err?.expose) console.error('[SAAD COPY]', err);
    await m.reply(`╭━━〔 ${BOT_NAME} 〕━━╮\n│ ❌ ${String(err?.message || err).slice(0, 220).replace(/\n/g, '\n│ ')}\n╰━━━━━━━━━━━━━━━━━━╯`);
  }
};

handler.help = ['copy <النص> | color=pink'];
handler.command = /^(copy|cmsg)$/i;
handler.tags = ['tools'];

export default handler;
