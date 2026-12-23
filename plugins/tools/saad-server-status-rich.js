// plugins/index/saad-server-status.js
// 𝐒𝐀𝐀𝐃 𝐁𝐎𝐓 — Server Status Rich Card
// الأمر: .sax أو .saadstatus أو .حالة-سعد

import os from 'os';
import { performance } from 'perf_hooks';
import { randomUUID } from 'crypto';

const BOT_NAME = '𝐒𝐀𝐀𝐃 𝐁𝐎𝐓';
const CHANNEL_URL = global.saadChannelUrl || '';

function formatDuration(seconds) {
  const value = Math.max(0, Math.floor(seconds));
  const days = Math.floor(value / 86400);
  const hours = Math.floor((value % 86400) / 3600);
  const minutes = Math.floor((value % 3600) / 60);
  const secs = value % 60;
  return `${days}d ${hours}h ${minutes}m ${secs}s`;
}

function formatBytes(bytes) {
  return `${(bytes / 1024 / 1024 / 1024).toFixed(2)} GB`;
}

function getMemoryInfo() {
  const total = os.totalmem();
  const free = os.freemem();
  const used = total - free;
  const percent = ((used / total) * 100).toFixed(1);

  return `${formatBytes(used)} / ${formatBytes(total)} (${percent}%)`;
}

function getLoad() {
  const load = os.loadavg?.()[0] || 0;
  const cores = Math.max(1, os.cpus()?.length || 1);
  return `${((load / cores) * 100).toFixed(1)}%`;
}

function buildStatus(speed) {
  const cpu = os.cpus()?.[0]?.model || 'Unknown CPU';
  const hostname = os.hostname() || 'Unknown host';

  return [
    `${BOT_NAME}`,
    '',
    `🔵 PING`,
    `• Latency : ${speed} ms`,
    `• Status  : ONLINE`,
    '',
    `🖥️ DEVICE`,
    `• Hostname : ${hostname}`,
    `• OS       : ${os.platform()} ${os.release()}`,
    `• CPU      : ${cpu}`,
    `• Cores    : ${os.cpus()?.length || 1}`,
    `• Load     : ${getLoad()}`,
    `• RAM      : ${getMemoryInfo()}`,
    `• Node.js  : ${process.version}`,
    `• Server Up: ${formatDuration(os.uptime())}`,
    '',
    `⏱️ BOT UPTIME`,
    `• ${formatDuration(process.uptime())}`,
    '',
    `© 2026 ${BOT_NAME}`
  ].join('\n');
}

function bookingParams(status) {
  const result = {
    icon: 'default',
    start_datetime: new Date().toISOString(),
    end_datetime: new Date(Date.now() + 10 * 60 * 1000).toISOString(),
    location: 'Saad Bot Server',
    description: status,
    display_text: '🌐 Server Info',
    display_content: {
      display_language: 'English',
      display_meeting_type: 'Server Status',
      display_bottom_sheet_header: `${BOT_NAME} • SERVER STATUS`,
      display_add_to_calendar_cta_text: BOT_NAME,
      display_view_on_maps_cta_text: 'View Status',
      display_manage_booking_cta_text: 'Visit Channel',
      display_manage_booking_not_supported_text: `${BOT_NAME} © 2026`,
      display_read_more: 'View Details'
    }
  };

  if (CHANNEL_URL) {
    result.booking_url = CHANNEL_URL;
    result.booking_management_url = CHANNEL_URL;
  }

  return result;
}

const handler = async (m, { conn }) => {
  const started = performance.now();
  await new Promise(resolve => setTimeout(resolve, 10));
  const speed = Math.max(0, performance.now() - started).toFixed(2);
  const responseId = randomUUID();
  const status = buildStatus(speed);

  const buttons = [
    {
      name: 'booking_confirmation',
      buttonParamsJson: JSON.stringify(bookingParams(status))
    }
  ];

  if (CHANNEL_URL) {
    buttons.push({
      name: 'cta_url',
      buttonParamsJson: JSON.stringify({
        display_text: '📢 Official Channel',
        url: CHANNEL_URL,
        merchant_url: CHANNEL_URL
      })
    });
  }

  try {
    await conn.relayMessage(
      m.chat,
      {
        messageContextInfo: {
          deviceListMetadata: {},
          deviceListMetadataVersion: 2
        },
        interactiveMessage: {
          header: {
            title: `${BOT_NAME} • SERVER STATUS`
          },
          body: {
            text: status
          },
          footer: {
            text: `© 2026 ${BOT_NAME} • All Rights Reserved`
          },
          nativeFlowMessage: {
            buttons,
            messageParamsJson: JSON.stringify({
              response_id: responseId,
              source: 'saad-server-status'
            })
          },
          contextInfo: {
            mentionedJid: [],
            forwardingScore: 1,
            isForwarded: true
          }
        }
      },
      { messageId: responseId }
    );

    await conn.sendMessage(m.chat, {
      react: { text: '✅', key: m.key }
    });
  } catch (error) {
    console.error('[SAAD SERVER STATUS]', error);
    await conn.sendMessage(
      m.chat,
      { text: `╭━━〔 ${BOT_NAME} 〕━━╮\n│\n${status}\n╰━━━━━━━━━━━━━━━━━━╯` },
      { quoted: m }
    );
  }
};

handler.help = ['sax', 'saadstatus', 'حالة-سعد'];
handler.tags = ['info', 'main'];
handler.command = /^(sax|saadstatus|حالة-سعد|status)$/i;
handler.group = false;
handler.limit = false;

export default handler;
