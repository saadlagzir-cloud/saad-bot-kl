const handler = async (m, { text, usedPrefix }) => {
  if (!text?.trim()) {
    return m.reply(`مثال:\n${usedPrefix}npm baileys`);
  }

  await m.reply('⏳ جاري البحث في NPM...');

  try {
    const response = await fetch(
      `https://registry.npmjs.org/-/v1/search?text=${encodeURIComponent(text)}&size=5`,
      {
        signal: AbortSignal.timeout(12000)
      }
    );

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const data = await response.json();
    const items = Array.isArray(data.objects) ? data.objects : [];

    if (!items.length) {
      return m.reply('❌ لم يتم العثور على أي حزمة.');
    }

    let result = `📦 *NPM SEARCH*\n`;
    result += `🔎 البحث: *${text}*\n\n`;

    for (const [index, item] of items.entries()) {
      const pkg = item.package || {};

      result += `${index + 1}. *${pkg.name || 'Unknown'}*`;
      if (pkg.version) result += ` \`v${pkg.version}\``;

      result += `\n`;
      result += `${pkg.description?.slice(0, 100) || 'بدون وصف'}\n`;
      result += `🔗 https://www.npmjs.com/package/${pkg.name}\n\n`;
    }

    return m.reply(result.trim());
  } catch (error) {
    console.error('[NPM SEARCH ERROR]', error);
    return m.reply(`❌ حدث خطأ أثناء البحث:\n${error.message}`);
  }
};

handler.help = ['npm <package>'];
handler.tags = ['search'];
handler.command = /^(npm|npmsearch)$/i;

export default handler;
