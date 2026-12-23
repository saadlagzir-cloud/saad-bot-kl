// ╭━━〔 𝐒𝐀𝐀𝐃 𝐁𝐎𝐓 〕━━╮
// │ PLUGIN : SOUND STICKER (SEARCH SONG + AUTO BEST 10s)
// ╰━━━━━━━━━━━━━━━━━━╯
// المسار: plugins/index/sticker/soundsticker.js
//
// الاستخدام:
//   1) رد على صورة/ستيكر بالأمر: .صوت_استيكر اسم الأغنية
//   2) أو أرسل ملفًا صوتيًا مع Reply على صورة/ستيكر بالأمر: .صوت_استيكر
//   2) اختر الأغنية من القائمة (أو اكتب .صوت_اختيار 2)
//   3) البوت يقص أقوى 10 ثواني تلقائيًا ويرسل ستيكر بصوت
//
// المكتبات: axios + yt-search (موجودتان) + ffmpeg مثبت في النظام (pkg install ffmpeg)
// تحذير: الستيكر الصوتي يعتمد على تعديل protobuf داخل Baileys (غير رسمي).
//        قد يتوقف مع أي تحديث لـ Baileys/واتساب، وفيه خطر على الرقم. استخدمه بحذر.

import fs from 'fs/promises';
import path from 'path';
import { spawn } from 'child_process';
import { randomBytes, randomUUID, createDecipheriv } from 'crypto';
import axios from 'axios';

const baileysLib = await import('@whiskeysockets/baileys').catch(() => ({}));
const B = { ...(baileysLib.default || {}), ...baileysLib };
const { prepareWAMessageMedia, generateWAMessageFromContent, proto } = B;

// المصدر الأول: نفس الـ API المستخدم في Download-songs.js عندك (بدون تغيير)
const API = 'http://engez.a7a.online/api/v1';
// المصدر الاحتياطي: yt-search (بحث) + SaveTube على دومين savetube.vip (نفس المستخدم في ytplay.js الشغّال عندك)

const ytsMod = await import('yt-search').catch(() => null);
const yts = ytsMod?.default || ytsMod;

const TEMP = path.join(process.cwd(), 'temp');
const FFMPEG = process.env.FFMPEG_PATH || 'ffmpeg';
const CLIP_SECONDS = 10;
const RESULTS_LIMIT = 5;
const MAX_AUDIO_BYTES = 15 * 1024 * 1024;
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const PENDING_TTL = 5 * 60 * 1000;
const MAX_PENDING = 50;

const pending = new Map(); // chat:sender -> { sticker, results, query, expires }
const busy = new Set();    // يمنع تكرار التنفيذ عند الضغط المتكرر

// ───────── أدوات عامة ─────────
const box = (title, lines = []) =>
  `╭━━〔 𝐒𝐀𝐀𝐃 𝐁𝐎𝐓 〕━━╮\n│ ${title}\n${lines.length ? '│\n' + lines.map((l) => '│ ' + l).join('\n') + '\n' : ''}╰━━━━━━━━━━━━━━━━━━╯`;

const react = (conn, m, emoji) =>
  conn.sendMessage(m.chat, { react: { text: emoji, key: m.key } }).catch(() => {});


// يدعم ملفًا صوتيًا مباشرًا بدل اسم الأغنية.
const mediaMime = (msg) => String((msg?.msg || msg)?.mimetype || msg?.mimetype || '').toLowerCase();
const isAudioTarget = (msg) => Boolean(msg) && (
  msg.mtype === 'audioMessage' || /^(audio|application\/ogg)/.test(mediaMime(msg))
);
const isVisualTarget = (msg) => Boolean(msg) && (
  msg.mtype === 'stickerMessage' ||
  mediaMime(msg) === 'image/webp' ||
  /^image\//.test(mediaMime(msg))
);

const downloadTarget = async (msg) => {
  if (!msg || typeof msg.download !== 'function') throw new Error('MEDIA DOWNLOAD FAILED');
  const buffer = await msg.download();
  if (!buffer?.length) throw new Error('MEDIA DOWNLOAD FAILED');
  return buffer;
};

const purgePending = () => {
  const now = Date.now();
  for (const [k, v] of pending) if (v.expires < now) pending.delete(k);
  while (pending.size > MAX_PENDING) pending.delete(pending.keys().next().value);
};

const cleanup = (files) =>
  Promise.all(files.filter(Boolean).map((f) => fs.rm(f, { force: true }).catch(() => {})));

// ───────── FFmpeg ─────────
const runFfmpeg = (args, { collect = false } = {}) =>
  new Promise((resolve, reject) => {
    const p = spawn(FFMPEG, ['-hide_banner', '-loglevel', 'error', ...args], {
      stdio: ['ignore', collect ? 'pipe' : 'ignore', 'pipe']
    });
    const out = [];
    let err = '';
    if (collect) p.stdout.on('data', (d) => out.push(d));
    p.stderr.on('data', (d) => { err = (err + d).slice(-2000); });
    const timer = setTimeout(() => { p.kill('SIGKILL'); reject(new Error('FFMPEG TIMEOUT')); }, 90000);
    p.on('error', (e) => {
      clearTimeout(timer);
      reject(new Error(e.code === 'ENOENT' ? 'FFMPEG NOT INSTALLED (pkg install ffmpeg)' : e.message));
    });
    p.on('close', (code) => {
      clearTimeout(timer);
      if (code === 0) resolve(Buffer.concat(out));
      else reject(new Error('FFMPEG: ' + err.trim().slice(-200)));
    });
  });

// صورة → ستيكر WebP 512x512 (شفاف) بدون sharp
const toStickerWebp = async (buffer) => {
  await fs.mkdir(TEMP, { recursive: true });
  const id = randomUUID();
  const input = path.join(TEMP, `ss_${id}.img`);
  const output = path.join(TEMP, `ss_${id}.webp`);
  try {
    await fs.writeFile(input, buffer);
    await runFfmpeg([
      '-y', '-i', input,
      '-vf', 'scale=512:512:force_original_aspect_ratio=decrease,format=rgba,pad=512:512:(ow-iw)/2:(oh-ih)/2:color=0x00000000,setsar=1',
      '-frames:v', '1', '-c:v', 'libwebp', '-lossless', '0', '-q:v', '70', '-preset', 'picture', '-an',
      output
    ]);
    return await fs.readFile(output);
  } finally {
    await cleanup([input, output]);
  }
};

// يبحث عن أقوى نافذة 10 ثواني (غالبًا الكورس) بتحليل طاقة الصوت
const findBestStart = async (file) => {
  const pcm = await runFfmpeg(
    ['-i', file, '-vn', '-ac', '1', '-ar', '8000', '-t', '600', '-f', 's16le', '-'],
    { collect: true }
  );
  const sr = 8000;
  const totalSec = pcm.length / 2 / sr;
  if (totalSec < 1) throw new Error('AUDIO TOO SHORT');
  if (totalSec <= CLIP_SECONDS) return { start: 0, duration: totalSec };

  const secs = Math.floor(totalSec);
  const energy = new Array(secs).fill(0);
  for (let s = 0; s < secs; s++) {
    const base = s * sr * 2;
    let sum = 0;
    for (let i = 0; i < sr; i++) {
      const v = pcm.readInt16LE(base + i * 2);
      sum += v * v;
    }
    energy[s] = Math.sqrt(sum / sr);
  }

  const maxStart = secs - CLIP_SECONDS;
  const minStart = Math.min(Math.floor(secs * 0.08), maxStart); // تجاوز المقدمة
  let win = 0;
  for (let i = 0; i < CLIP_SECONDS; i++) win += energy[i];
  let best = { start: 0, score: -1 };
  for (let s = 0; s <= maxStart; s++) {
    if (s > 0) win += energy[s + CLIP_SECONDS - 1] - energy[s - 1];
    if (s >= minStart && win > best.score) best = { start: s, score: win };
  }
  return { start: best.start, duration: CLIP_SECONDS };
};

const cutAudio = (input, output, start, duration) =>
  runFfmpeg([
    '-y', '-ss', String(start), '-t', String(duration), '-i', input,
    '-vn', '-ac', '1', '-ar', '48000',
    '-af', `afade=t=in:st=0:d=0.2,afade=t=out:st=${Math.max(0, duration - 0.5).toFixed(2)}:d=0.5`,
    '-c:a', 'libopus', '-b:a', '48k', '-f', 'ogg',
    output
  ]);

// ───────── مصادر الأغاني (مع إعادة محاولة + بديل احتياطي) ─────────
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const withRetry = async (fn, tries = 2, delay = 1500) => {
  let last;
  for (let i = 0; i < tries; i++) {
    try { return await fn(); } catch (e) {
      last = e;
      const status = e?.response?.status;
      const retryable = !status || status >= 500 || status === 429;
      if (!retryable || i === tries - 1) break;
      await sleep(delay);
    }
  }
  throw last;
};

const errText = (e) => (e?.response?.status ? `HTTP ${e.response.status}` : e?.message || String(e));

const searchSpotify = async (q) => {
  const { data } = await withRetry(() =>
    axios.get(`${API}/search/spotify`, { params: { q }, timeout: 20000 })
  );
  const results = data?.response?.results;
  if (!data?.success || !Array.isArray(results)) return [];
  return results
    .filter((t) => t?.url)
    .slice(0, RESULTS_LIMIT)
    .map((t) => ({
      source: 'spotify',
      name: String(t.name || 'Unknown'),
      artist: String(t.artist || 'Unknown'),
      duration: String(t.duration || '--:--'),
      url: t.url
    }));
};

const searchYoutube = async (q) => {
  if (typeof yts !== 'function') throw new Error('yt-search not installed');
  const res = await yts(q);
  return (res?.videos || [])
    .filter((v) => v?.url && v.seconds >= 30 && v.seconds <= 600)
    .slice(0, RESULTS_LIMIT)
    .map((v) => ({
      source: 'youtube',
      name: String(v.title || 'Unknown'),
      artist: String(v.author?.name || 'Unknown'),
      duration: String(v.timestamp || '--:--'),
      url: v.url
    }));
};

// يجرّب Spotify أولًا ثم YouTube
const searchSongs = async (q) => {
  let spotifyErr;
  try {
    const r = await searchSpotify(q);
    if (r.length) return r;
  } catch (e) {
    spotifyErr = e;
    console.error('[SAAD BOT][soundsticker] spotify search failed:', errText(e));
  }
  try {
    return await searchYoutube(q);
  } catch (e) {
    console.error('[SAAD BOT][soundsticker] youtube search failed:', errText(e));
    if (spotifyErr) throw new Error(`ALL SEARCH SOURCES FAILED (spotify: ${errText(spotifyErr)} | youtube: ${errText(e)})`);
    return [];
  }
};

// عميل SaveTube على savetube.vip (نفس منطق ytplay.js). الدومين القديم savetube.me لم يعد يعمل.
const ST_KEY = 'C5D58EF67A7584E4A29F6C35BBC4EB12';
const ST_HEADERS = {
  'User-Agent': 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/133.0.0.0 Mobile Safari/537.36',
  Referer: 'https://save-tube.com/'
};
const YT_ID = /^((?:https?:)?\/\/)?((?:www|m|music)\.)?(?:youtube\.com|youtu\.be)\/(?:watch\?v=)?(?:embed\/)?(?:v\/)?(?:shorts\/)?([a-zA-Z0-9_-]{11})/;

const stDecode = (enc) => {
  const data = Buffer.from(enc, 'base64');
  const decipher = createDecipheriv('aes-128-cbc', Buffer.from(ST_KEY, 'hex'), data.subarray(0, 16));
  return JSON.parse(Buffer.concat([decipher.update(data.subarray(16)), decipher.final()]).toString());
};

const savetubeUrl = async (youtubeUrl) => {
  const id = String(youtubeUrl).match(YT_ID)?.[3];
  if (!id) throw new Error('INVALID YOUTUBE URL');
  let last;
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const cdnRes = await axios.get('https://media.savetube.vip/api/random-cdn', { timeout: 10000 });
      const cdn = cdnRes.data?.cdn;
      if (!cdn) throw new Error('no cdn');
      const infoRes = await axios.post(
        `https://${cdn}/v2/info`,
        { url: `https://www.youtube.com/watch?v=${id}` },
        { timeout: 15000, headers: ST_HEADERS }
      );
      const info = stDecode(infoRes.data.data);
      const dlRes = await axios.post(
        `https://${cdn}/download`,
        { downloadType: 'audio', quality: '128', key: info.key },
        { timeout: 30000, headers: { 'Content-Type': 'application/json', ...ST_HEADERS } }
      );
      const dlUrl = dlRes.data?.data?.downloadUrl;
      if (!dlUrl) throw new Error('no direct link');
      return dlUrl;
    } catch (e) {
      last = e;
      if (attempt < 3) await sleep(800 * attempt);
    }
  }
  throw new Error('SAVETUBE FAILED (' + errText(last) + ')');
};

// يرجع رابط ملف mp3 جاهز للتحميل
const resolveAudioUrl = async (track) => {
  if (track.source === 'youtube') return savetubeUrl(track.url);

  try {
    const { data } = await withRetry(() =>
      axios.get(`${API}/download/spotify`, { params: { url: track.url }, timeout: 30000 })
    );
    const dl = data?.response?.downloadUrl;
    if (data?.success && dl) return dl;
    throw new Error('DOWNLOAD LINK UNAVAILABLE');
  } catch (e) {
    console.error('[SAAD BOT][soundsticker] spotify download failed, trying YouTube:', errText(e));
    const found = await searchYoutube(`${track.name} ${track.artist}`);
    if (!found.length) throw new Error(`NO FALLBACK SOURCE (spotify: ${errText(e)})`);
    return savetubeUrl(found[0].url);
  }
};

const downloadSong = async (track, outFile) => {
  const dl = await resolveAudioUrl(track);
  let res;
  try {
    res = await withRetry(() =>
      axios.get(dl, {
        responseType: 'arraybuffer',
        timeout: 90000,
        maxContentLength: MAX_AUDIO_BYTES,
        maxBodyLength: MAX_AUDIO_BYTES
      })
    );
  } catch (e) {
    if (/maxContentLength/i.test(e.message)) throw new Error('AUDIO FILE TOO LARGE (>15MB)');
    throw new Error('AUDIO FILE DOWNLOAD FAILED (' + errText(e) + ')');
  }
  await fs.writeFile(outFile, Buffer.from(res.data));
};

// ───────── الستيكر الصوتي (تعديل protobuf — غير رسمي) ─────────
const PATCH_FLAG = Symbol.for('saad.audioSticker.patched');

const patchProto = (M) => {
  const patches = [
    [M, 'audioStickerMessage', 1074, M?.FutureProofMessage],
    [M?.StickerMessage, 'audioMessage', 210, M?.AudioMessage]
  ];
  if (patches.some(([type, , , schema]) => !type || !schema)) {
    throw new Error('UNSUPPORTED BAILEYS BUILD (audio sticker not available)');
  }
  for (const [type, field, tag, schema] of patches) {
    if (type[PATCH_FLAG]) continue; // لا يتكرر عند إعادة تحميل الإضافة
    type[PATCH_FLAG] = true;
    const origEncode = type.encode;
    type.encode = (message, writer) =>
      message[field]
        ? schema.encode(message[field], origEncode(message, writer).uint32(tag).fork()).ldelim()
        : origEncode(message, writer);
  }
};

const sendAudioSticker = async (conn, chat, stickerBuf, oggBuf, seconds) => {
  const opts = { upload: conn.waUploadToServer };

  let audioMessage;
  for (const ptt of [true, false]) {
    try {
      const a = await prepareWAMessageMedia(
        { audio: oggBuf, mimetype: 'audio/ogg; codecs=opus', ptt, seconds: Math.max(1, Math.round(seconds)) },
        opts
      );
      audioMessage = a.audioMessage;
      if (audioMessage) break;
    } catch (e) {
      console.error('[SAAD BOT][soundsticker] audio prepare failed (ptt=' + ptt + '):', e.message);
      if (!ptt) throw e;
    }
  }
  if (!audioMessage) throw new Error('AUDIO UPLOAD FAILED');

  const p = await prepareWAMessageMedia({ sticker: stickerBuf }, opts);
  patchProto(p.constructor?.FutureProofMessage ? p.constructor : proto?.Message);
  p.stickerMessage.audioMessage = audioMessage;

  const messageId =
    (typeof conn.generateMessageIDV2 === 'function' && conn.generateMessageIDV2(conn.user?.id)) ||
    '3EB0' + randomBytes(9).toString('hex').toUpperCase();

  await conn.relayMessage(
    chat,
    {
      __proto__: p,
      audioStickerMessage: { message: p },
      messageContextInfo: { messageSecret: randomBytes(32) }
    },
    { messageId }
  );
};

// ───────── قائمة الاختيار ─────────
const sendSongList = async (conn, m, usedPrefix, results, query) => {
  const header = box('🎧 SOUND STICKER • SONG SEARCH', [`🔍 ${query}`, `📊 RESULTS: ${results.length}`]);

  if (generateWAMessageFromContent && proto) {
    try {
      const buttons = [{
        name: 'single_select',
        buttonParamsJson: JSON.stringify({
          title: '▻ Choose a song ⚡',
          sections: [
            {
              title: 'Songs',
              rows: results.map((t, i) => ({
                title: `${i + 1}. ${t.name}`.slice(0, 24),
                description: `👤 ${t.artist} | ⏱ ${t.duration}`.slice(0, 48),
                id: `${usedPrefix}صوت_اختيار ${i + 1}`
              }))
            },
            {
              title: 'Options',
              rows: [{ title: '✖️ Cancel', description: 'Close this search', id: `${usedPrefix}صوت_الغاء` }]
            }
          ]
        })
      }];

      const msg = generateWAMessageFromContent(
        m.chat,
        {
          viewOnceMessage: {
            message: {
              messageContextInfo: { deviceListMetadata: {}, deviceListMetadataVersion: 2 },
              interactiveMessage: proto.Message.InteractiveMessage.fromObject({
                body: proto.Message.InteractiveMessage.Body.create({
                  text: header + '\n\n👇 اختر الأغنية من القائمة:'
                }),
                footer: proto.Message.InteractiveMessage.Footer.create({
                  text: '𝐒𝐀𝐀𝐃 𝐁𝐎𝐓 • Sound stickers'
                }),
                nativeFlowMessage: proto.Message.InteractiveMessage.NativeFlowMessage.fromObject({ buttons })
              })
            }
          }
        },
        {}
      );
      await conn.relayMessage(m.chat, msg.message, { messageId: msg.key.id });
      return;
    } catch (e) {
      console.error('[SAAD BOT][soundsticker] interactive list failed, using text:', e.message);
    }
  }

  // بديل نصي إذا فشلت القائمة التفاعلية
  const lines = results.map((t, i) => `${i + 1}. ${t.name} — ${t.artist} (${t.duration})`);
  await m.reply(box('🎧 SOUND STICKER • SONG SEARCH', [
    ...lines, '', `اختر برقم الأغنية: ${usedPrefix}صوت_اختيار 1`
  ]));
};

// ───────── المعالج ─────────
const handler = async (m, { conn, text, usedPrefix, command }) => {
  const cmd = String(command).toLowerCase();
  const key = `${m.chat}:${m.sender}`;
  purgePending();

  // ═══ إلغاء ═══
  if (cmd === 'صوت_الغاء') {
    pending.delete(key);
    return m.reply(box('✖️ CANCELLED', ['تم إلغاء البحث.']));
  }

  // ═══ اختيار أغنية ═══
  if (cmd === 'صوت_اختيار') {
    const state = pending.get(key);
    if (!state) {
      return m.reply(box('⌛ NO ACTIVE SEARCH', [
        'لا يوجد بحث فعّال أو انتهت مهلته.',
        `ابدأ من جديد: ${usedPrefix}صوت_استيكر اسم الأغنية`
      ]));
    }
    const idx = parseInt(String(text || '').trim(), 10) - 1;
    if (!Number.isInteger(idx) || idx < 0 || idx >= state.results.length) {
      return m.reply(box('⚠️ INVALID CHOICE', [`اختر رقمًا من 1 إلى ${state.results.length}`]));
    }
    if (busy.has(key)) return m.reply(box('⏳ PROCESSING', ['طلبك قيد التنفيذ، انتظر قليلًا.']));

    busy.add(key);
    const track = state.results[idx];
    const id = randomUUID();
    const rawFile = path.join(TEMP, `ss_${id}.mp3`);
    const clipFile = path.join(TEMP, `ss_${id}.ogg`);
    try {
      await react(conn, m, '⏳');
      await fs.mkdir(TEMP, { recursive: true });

      await downloadSong(track, rawFile);
      const { start, duration } = await findBestStart(rawFile);
      await cutAudio(rawFile, clipFile, start, duration);
      const ogg = await fs.readFile(clipFile);

      await sendAudioSticker(conn, m.chat, state.sticker, ogg, duration);
      await react(conn, m, '✅');
    } catch (err) {
      console.error('[SAAD BOT][soundsticker]', err);
      await react(conn, m, '❌');
      await m.reply(box('❌ SYSTEM ERROR', [String(err?.message || err).slice(0, 160)]));
    } finally {
      busy.delete(key);
      await cleanup([rawFile, clipFile]);
    }
    return;
  }

  // ═══ بدء البحث ═══
  const query = String(text || '').trim();
  const quoted = m.quoted || null;
  const currentIsAudio = isAudioTarget(m);
  const currentIsVisual = isVisualTarget(m);
  const quotedIsAudio = isAudioTarget(quoted);
  const quotedIsVisual = isVisualTarget(quoted);

  // الوضع الجديد: أرسل ملفًا صوتيًا مع Reply على صورة/ستيكر، أو اعكس الترتيب.
  // لا يحتاج اسم أغنية ولا بحث Spotify/YouTube.
  const audioTarget = currentIsAudio ? m : (quotedIsAudio ? quoted : null);
  const visualTarget = currentIsAudio
    ? (quotedIsVisual ? quoted : null)
    : (quotedIsVisual ? quoted : (currentIsVisual ? m : null));

  if (audioTarget && visualTarget && !query) {
    if (busy.has(key)) return m.reply(box('⏳ PROCESSING', ['طلبك قيد التنفيذ، انتظر قليلًا.']));

    busy.add(key);
    const id = randomUUID();
    const rawFile = path.join(TEMP, `ss_direct_${id}.audio`);
    const clipFile = path.join(TEMP, `ss_direct_${id}.ogg`);

    try {
      await react(conn, m, '⏳');
      await fs.mkdir(TEMP, { recursive: true });

      const [audioBuffer, visualBuffer] = await Promise.all([
        downloadTarget(audioTarget),
        downloadTarget(visualTarget)
      ]);

      if (audioBuffer.length > MAX_AUDIO_BYTES) throw new Error('AUDIO FILE TOO LARGE (>15MB)');
      if (visualBuffer.length > MAX_IMAGE_BYTES) throw new Error('IMAGE TOO LARGE (>5MB)');

      await fs.writeFile(rawFile, audioBuffer);
      const visualMime = mediaMime(visualTarget);
      const sticker = visualTarget.mtype === 'stickerMessage' || visualMime === 'image/webp'
        ? visualBuffer
        : await toStickerWebp(visualBuffer);

      const { start, duration } = await findBestStart(rawFile);
      await cutAudio(rawFile, clipFile, start, duration);
      const ogg = await fs.readFile(clipFile);

      await sendAudioSticker(conn, m.chat, sticker, ogg, duration);
      await react(conn, m, '✅');
    } catch (err) {
      console.error('[SAAD BOT][soundsticker direct audio]', err);
      await react(conn, m, '❌');
      await m.reply(box('❌ SYSTEM ERROR', [String(err?.message || err).slice(0, 160)]));
    } finally {
      busy.delete(key);
      await cleanup([rawFile, clipFile]);
    }
    return;
  }

  const q = quoted || m;
  const mime = mediaMime(q);
  const isSticker = q.mtype === 'stickerMessage' || mime === 'image/webp';
  const isImage = /^image\//.test(mime);

  if (!query || (!isSticker && !isImage)) {
    return m.reply(box('🎧 SOUND STICKER', [
      'رد على صورة أو ستيكر مع اسم الأغنية:',
      `${usedPrefix}${command} اسم الأغنية`,
      '',
      'ثم اختر الأغنية وسأقص أقوى 10 ثواني تلقائيًا.'
    ]));
  }

  try {
    await react(conn, m, '🔍');

    const media = await downloadTarget(q);
    if (!media?.length) throw new Error('MEDIA DOWNLOAD FAILED');
    if (media.length > MAX_IMAGE_BYTES) throw new Error('IMAGE TOO LARGE (>5MB)');

    const sticker = isSticker || mime === 'image/webp' ? media : await toStickerWebp(media);

    const results = await searchSongs(query);
    if (!results.length) {
      await react(conn, m, '❌');
      return m.reply(box('❌ NO RESULTS', ['لم أجد أغنية بهذا الاسم، جرّب كلمات أخرى.']));
    }

    pending.set(key, { sticker, results, query, expires: Date.now() + PENDING_TTL });
    purgePending();

    await sendSongList(conn, m, usedPrefix, results, query);
    await react(conn, m, '✅');
  } catch (err) {
    console.error('[SAAD BOT][soundsticker]', err);
    await react(conn, m, '❌');
    await m.reply(box('❌ SYSTEM ERROR', [String(err?.message || err).slice(0, 160)]));
  }
};

handler.help = ['صوت_استيكر <أغنية>', 'صوت_استيكر (ملف صوتي)', 'asticker <song>'];
handler.tags = ['sticker'];
handler.command = /^(صوت_استيكر|asticker|صوت_ستيك|soundsticker|صوت_اختيار|صوت_الغاء)$/i;

export default handler;

