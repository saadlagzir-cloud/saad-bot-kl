let bioInterval = null;

export default {
  before: async function all() {
    if (!global.autobio || bioInterval) return;

    const updateBio = async () => {
      const uptime = process.uptime() * 1000;
      const bio = `🤖 Aktif Selama: ${clockString(uptime)} | 💌 by: ${global.wm || ''}`;

      await this.updateProfileStatus(bio).catch(() => {});
    };

    await updateBio();

    bioInterval = setInterval(updateBio, 60000);
  }
};

function clockString(ms) {
  if (Number.isNaN(ms)) return '--:--:--';

  const h = Math.floor(ms / 3600000);
  const m = Math.floor(ms / 60000) % 60;
  const s = Math.floor(ms / 1000) % 60;

  return [h, m, s]
    .map(value => String(value).padStart(2, '0'))
    .join(':');
}
