// 𝐒𝐀𝐀𝐃 𝐁𝐎𝐓

import { watchFile, unwatchFile } from 'fs';
import chalk from 'chalk';
import { fileURLToPath } from 'url';
import fs from 'fs';
import fetch from 'node-fetch';
import axios from 'axios';
import moment from 'moment-timezone';

/*
 * الصلاحيات: نظام النخبة فقط (data/elite.json).
 * رقم البوت المربوط يصير نخبة تلقائياً، وإدارة النخبة بأمر: .نخبة
 */

/*
 * إعدادات البوت
 */

global.languaje = 'Arabic';
global.vs = '1.7.0';
global.nameqr = 'Saad-bot';
global.namebot = '𝐒𝐀𝐀𝐃 𝐁𝐎𝐓 ↯˹🖤˼↯';

global.sessions = 'sessions';
global.jadi = 'SAADjadibot';
global.SAADJadiBots = true;
global.baileys = '@whiskeysockets/baileys';

global.fetch = fetch;
global.axios = axios;
global.moment = moment;
global.fs = fs;

/*
 * إعدادات ملفات الزرف
 */

global.zarf = {
  folder: 'zarf',
  image: 'zarf/image.jpeg',
  audio: 'zarf/sounds/AUDIO.mp3',
  video: 'zarf/data/zarf.mp4',

  command: 'اوت',

  subject: '𝐒𝐀𝐀𝐃 مـــزرف',

  description:
    '𝐖𝐄 𝐍𝐄𝐕𝐄𝐑 𝐅𝐎𝐑𝐆𝐄𝐓, 𝐖𝐄 𝐍𝐄𝐕𝐄𝐑 𝐅𝐎𝐑𝐆𝐈𝐕𝐄. 𝐖𝐄 𝐃𝐎𝐍’𝐓 𝐒𝐄𝐄𝐊 𝐑𝐄𝐕𝐄𝐍𝐆𝐄 𝐎𝐔𝐓 𝐎𝐅 𝐀𝐍𝐆𝐄𝐑, 𝐁𝐔𝐓 𝐎𝐔𝐓 𝐎𝐅 𝐏𝐑𝐈𝐃𝐄. 𝐓𝐈𝐌𝐄 𝐖𝐈𝐋𝐋 𝐏𝐀𝐒𝐒, 𝐌𝐄𝐌𝐎𝐑𝐈𝐄𝐒 𝐖𝐈𝐋𝐋 𝐅𝐀𝐃𝐄, 𝐁𝐔𝐓 𝐄𝐕𝐄𝐑𝐘 𝐁𝐄𝐓𝐑𝐀𝐘𝐀𝐋 𝐖𝐈𝐋𝐋 𝐇𝐀𝐕𝐄 𝐈𝐓𝐒 𝐏𝐑𝐈𝐂𝐄. 𝐖𝐄 𝐃𝐎𝐍’𝐓 𝐓𝐇𝐑𝐄𝐀𝐓𝐄, 𝐖𝐄 𝐖𝐀𝐈𝐓… 𝐁𝐄𝐂𝐀𝐔𝐒𝐄 𝐎𝐔𝐑 𝐒𝐈𝐋𝐄𝐍𝐂𝐄 𝐈𝐒 𝐍𝐄𝐕𝐄𝐑 𝐖𝐄𝐀𝐊𝐍𝐄𝐒𝐒.',

  mention: '𝐒𝐀𝐀𝐃 𝐑𝐄𝐕𝐄𝐍𝐆𝐄',

  message:
    '*𝐖𝐄 𝐃𝐎𝐍𝐓 𝐋𝐄𝐀𝐕𝐄 𝐓𝐑𝐀𝐂𝐄𝐒, 𝐖𝐄 𝐋𝐄𝐀𝐕𝐄 𝐋𝐄𝐆𝐄𝐍𝐃𝐒 𝐓𝐇𝐀𝐓 𝐍𝐎 𝐓𝐈𝐌𝐄 𝐂𝐀𝐍 𝐄𝐑𝐀𝐒𝐄. 𝐖𝐄 𝐃𝐎𝐍’𝐓 𝐅𝐎𝐋𝐋𝐎𝐖 𝐇𝐈𝐒𝐓𝐎𝐑𝐘, 𝐖𝐄 𝐃𝐄𝐂𝐈𝐃𝐄 𝐖𝐇𝐄𝐍 𝐀𝐍 𝐄𝐑𝐀 𝐁𝐄𝐆𝐈𝐍𝐒 𝐀𝐍𝐃 𝐖𝐇𝐄𝐍 𝐈𝐓 𝐄𝐍𝐃𝐒*',

  /*
   * مهم:
   * false = لا يغير رتب الأدمن نهائيًا.
   * true = يسمح للكود بإدارة الرتب مع حماية المطورين.
   */
  manageRanks: false,

  closeGroup: true,
  changeSubject: true,
  changeDescription: true,
  sendImage: true,
  sendAudio: true,
  sendVideo: true
};

/*
 * حقوق الملصقات والرسائل
 */

global.packname = '𝐵𝑌 | 𝐒𝐀𝐀𝐃 𝐁𝐎𝐓🕷⃝⃕𝆺𝅥𝆹𝅥';
global.author = '𝐵𝑌 | 𝐒𝐀𝐀𝐃 𝐁𝐎𝐓🕷⃝⃕𝆺𝅥𝅥';
global.gt = '𝐒𝐀𝐀𝐃 𝐁𝐎𝐓🕷⃝⃕𝆺𝅥𝆹𝅥';
global.wm = '𝐒𝐀𝐀𝐃 𝐁𝐎𝐓 ↯˹🖤˼↯';

/*
 * القنوات والمجموعة الرسمية
 */

global.ch = {
  ch1: '120363429763830108@newsletter',
  ch2: '120363429763830108@newsletter'
};

global.group =
  'https://chat.whatsapp.com/GTvmW4Qasx17ZMw0DQ6uhr';

/*
 * إعادة تحميل config.js عند التعديل
 */

const file = fileURLToPath(import.meta.url);

watchFile(file, () => {
  unwatchFile(file);

  console.log(
    chalk.redBright("Update 'config.js'")
  );

  import(`${file}?update=${Date.now()}`);
});
