const handler = async (m, { text, usedPrefix }) => {
  if (!text?.trim()) {
    return m.reply(`مثال:\n${usedPrefix}github baileys`);
  }

  await m.reply('⏳ جاري البحث في GitHub...');

  try {
    const response = await fetch(
      `https://api.github.com/search/repositories?q=${encodeURIComponent(text)}&sort=stars&order=desc&per_page=5`,
      {
        headers: {
          'User-Agent': 'SAAD-BOT',
          'Accept': 'application/vnd.github+json'
        },
        signal: AbortSignal.timeout(12000)
      }
    );

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const data = await response.json();
    const items = Array.isArray(data.items) ? data.items : [];

    if (!items.length) {
      return m.reply('❌ لم يتم العثور على أي مستودع.');
    }

    let result = `🐙 *𝐒𝐀𝐀𝐃 𝐁𝐎𝐓 — GitHub Search*\n`;
    result += `🔎 البحث: *${text}*\n\n`;

    for (const [index, repo] of items.entries()) {
      const stars = Number(repo.stargazers_count || 0).toLocaleString('en-US');
      const forks = Number(repo.forks_count || 0).toLocaleString('en-US');

      result += `${index + 1}. *${repo.full_name || 'Unknown'}*\n`;
      result += `⭐ Stars: ${stars} | 🍴 Forks: ${forks}\n`;
      result += `${repo.description?.slice(0, 120) || 'بدون وصف'}\n`;
      result += `🔗 ${repo.html_url}\n\n`;
    }

    return m.reply(result.trim());
  } catch (error) {
    console.error('[SAAD BOT][GITHUB SEARCH]', error);
    return m.reply(`❌ حدث خطأ أثناء البحث:\n${error.message}`);
  }
};

handler.help = ['github <بحث>', 'gh <بحث>'];
handler.tags = ['search'];
handler.command = /^(github|gh|ghsearch)$/i;

export default handler;
