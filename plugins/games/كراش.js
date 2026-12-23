// wordcrash.js
// ᴍᴏᴅᴇ ʙʏ : https://t.me/YatoCoding
// كلمة كراش — Word Crash: unscramble the falling word before it crashes.
// Levels auto-escalate, word + speed randomized every round. Meteor / fiery theme.
// ESM Plugin for 𝐒𝐀𝐀𝐃 𝐁𝐎𝐓

const html = `
<style>
:root {
  --bg: #0c0605;
  --card: rgba(24, 12, 10, 0.88);
  --panel: rgba(40, 18, 14, 0.7);
  --line: rgba(255, 140, 60, 0.25);
  --text: #fff3ea;
  --muted: #c9a08e;
  --flame-1: #ff4d00;
  --flame-2: #ffb703;
  --flame-3: #ff0844;
  --ok: #2be593;
  --shadow: 0 0 60px rgba(255, 90, 0, .25);
  --font: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif;
}

* { margin:0; padding:0; box-sizing:border-box; -webkit-tap-highlight-color:transparent; }

html, body {
  min-height: 100vh;
  background: transparent;
  color: var(--text);
  font-family: var(--font);
  user-select: none;
}

.stage {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px 12px;
  position: relative;
  overflow: hidden;
}

.stage::before {
  content: '';
  position: absolute;
  inset: -30%;
  background:
    radial-gradient(circle at 25% 15%, rgba(255,77,0,0.25), transparent 45%),
    radial-gradient(circle at 80% 85%, rgba(255,8,68,0.2), transparent 45%);
  filter: blur(40px);
  animation: heat 6s ease-in-out infinite alternate;
  z-index: 0;
}

@keyframes heat {
  from { transform: scale(1) translateY(0); }
  to { transform: scale(1.08) translateY(-2%); }
}

.card {
  position: relative;
  z-index: 1;
  width: 100%;
  max-width: 380px;
  background: var(--card);
  backdrop-filter: blur(16px);
  border: 1px solid var(--line);
  border-radius: 24px;
  padding: 18px;
  box-shadow: var(--shadow);
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-bottom: 12px;
  border-bottom: 1px solid var(--line);
  margin-bottom: 12px;
}

.title {
  font-size: 19px;
  font-weight: 800;
  background: linear-gradient(90deg, var(--flame-2), var(--flame-1), var(--flame-3));
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}

.level-badge {
  font-size: 12px;
  font-weight: 800;
  color: var(--flame-2);
  background: rgba(255,183,3,0.12);
  border: 1px solid var(--flame-2);
  border-radius: 20px;
  padding: 4px 10px;
}

.stats {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
  margin-bottom: 12px;
  text-align: center;
}

.stat-box {
  background: var(--panel);
  border: 1px solid var(--line);
  border-radius: 12px;
  padding: 8px 4px;
}

.stat-title { font-size: 11px; color: var(--muted); margin-bottom: 2px; }
.stat-val { font-size: 17px; font-weight: 800; }

.timer-track {
  height: 8px;
  background: var(--panel);
  border-radius: 8px;
  overflow: hidden;
  margin-bottom: 14px;
  border: 1px solid var(--line);
}

.timer-fill {
  height: 100%;
  width: 100%;
  background: linear-gradient(90deg, var(--ok), var(--flame-2), var(--flame-1));
  transform-origin: left;
  transition: width linear;
}

.crash-zone {
  position: relative;
  height: 190px;
  border-radius: 16px;
  background: linear-gradient(180deg, rgba(255,255,255,0.02), rgba(255,77,0,0.06));
  border: 1px solid var(--line);
  overflow: hidden;
  margin-bottom: 14px;
}

.ground-line {
  position: absolute;
  bottom: 34px;
  left: 0;
  right: 0;
  height: 2px;
  background: repeating-linear-gradient(90deg, var(--flame-1) 0 10px, transparent 10px 20px);
  opacity: .6;
}

.falling-word {
  position: absolute;
  top: 10px;
  left: 50%;
  transform: translateX(-50%);
  font-size: 26px;
  font-weight: 800;
  letter-spacing: 3px;
  color: var(--flame-2);
  text-shadow: 0 0 14px rgba(255,183,3,0.6), 0 0 30px rgba(255,77,0,0.4);
  white-space: nowrap;
  transition: top linear;
}

.impact {
  position: absolute;
  bottom: 30px;
  left: 50%;
  transform: translate(-50%, 0);
  font-size: 34px;
  opacity: 0;
  pointer-events: none;
}

.impact.show {
  animation: impact-pop .5s ease forwards;
}

@keyframes impact-pop {
  0% { opacity: 1; transform: translate(-50%, 0) scale(0.5); }
  60% { opacity: 1; transform: translate(-50%, 0) scale(1.3); }
  100% { opacity: 0; transform: translate(-50%, 0) scale(1.6); }
}

.spark {
  position: absolute;
  bottom: 32px;
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: var(--flame-2);
  animation: spark-fly .6s ease-out forwards;
}

@keyframes spark-fly {
  to { transform: translate(var(--dx), var(--dy)); opacity: 0; }
}

.input-row {
  display: flex;
  gap: 8px;
  margin-bottom: 12px;
}

#wordInput {
  flex: 1;
  background: var(--panel);
  border: 1px solid var(--line);
  border-radius: 12px;
  padding: 12px 14px;
  color: var(--text);
  font-size: 16px;
  font-weight: 700;
  text-align: center;
  outline: none;
}

#wordInput:focus {
  border-color: var(--flame-2);
  box-shadow: 0 0 0 3px rgba(255,183,3,0.15);
}

.submit-btn {
  border: 0;
  background: linear-gradient(90deg, var(--flame-2), var(--flame-1));
  color: #2a0d00;
  font-weight: 800;
  font-size: 15px;
  border-radius: 12px;
  padding: 0 18px;
  cursor: pointer;
}

.submit-btn:active { transform: scale(0.96); }

.status {
  text-align: center;
  font-size: 13px;
  font-weight: 700;
  min-height: 18px;
  margin-bottom: 12px;
  color: var(--muted);
}

.status.ok { color: var(--ok); }
.status.bad { color: var(--flame-3); }

.hint-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
}

.hint-btn {
  background: transparent;
  border: 1px solid var(--flame-2);
  color: var(--flame-2);
  font-size: 12px;
  font-weight: 700;
  border-radius: 10px;
  padding: 6px 10px;
  cursor: pointer;
}

.hint-btn:disabled { opacity: .35; cursor: not-allowed; }

.restart-btn {
  width: 100%;
  border: 0;
  background: linear-gradient(90deg, var(--flame-3), var(--flame-1));
  color: #fff;
  font-size: 15px;
  font-weight: 800;
  border-radius: 14px;
  padding: 13px 0;
  cursor: pointer;
}

.restart-btn:active { transform: scale(0.97); }

.gameover-note {
  text-align: center;
  font-size: 12px;
  color: var(--muted);
  margin-bottom: 10px;
  min-height: 14px;
}

.footer {
  text-align: center;
  margin-top: 14px;
  font-size: 11px;
  color: var(--muted);
}
</style>

<main class="stage">
  <div class="card">
    <div class="header">
      <div class="title">💥 كلمة كراش</div>
      <div class="level-badge">المستوى <span id="levelVal">1</span></div>
    </div>

    <div class="stats">
      <div class="stat-box">
        <div class="stat-title">النقاط</div>
        <div class="stat-val" id="scoreVal">0</div>
      </div>
      <div class="stat-box">
        <div class="stat-title">أفضل نتيجة</div>
        <div class="stat-val" id="bestVal">0</div>
      </div>
      <div class="stat-box">
        <div class="stat-title">المحاولات</div>
        <div class="stat-val" id="livesVal">❤️❤️❤️</div>
      </div>
    </div>

    <div class="timer-track"><div class="timer-fill" id="timerFill"></div></div>

    <div class="crash-zone" id="crashZone">
      <div class="ground-line"></div>
      <div class="falling-word" id="fallingWord">--</div>
      <div class="impact" id="impact">💥</div>
    </div>

    <div class="hint-row">
      <button class="hint-btn" id="hintBtn">💡 تلميح (<span id="hintCount">2</span>)</button>
      <span class="gameover-note" id="wordLenNote"></span>
    </div>

    <div class="input-row">
      <input id="wordInput" type="text" placeholder="اكتب الكلمة الصحيحة..." autocomplete="off" />
      <button class="submit-btn" id="submitBtn">إرسال</button>
    </div>

    <div class="status" id="status">رتّب الحروف واكتب الكلمة قبل ما توصل الأرض!</div>

    <button class="restart-btn" id="restart">🔄 ابدأ من جديد</button>

    <div class="footer">𝐒𝐀𝐀𝐃 𝐁𝐎𝐓 — Word Crash Engine</div>
  </div>
</main>

<script>
(() => {
  const wordBank = {
    1: ['قلم','باب','كتاب','شمس','قمر','بيت','ماء','نار','ورد','سمك'],
    2: ['مدرسة','حديقة','سيارة','طائرة','مطبخ','حاسوب','هاتف','ساعة','جامعة','مكتبة'],
    3: ['استقلال','مستشفى','برمجة','مهندس','اقتصاد','ديمقراطية','مغامرة','تكنولوجيا','مسؤولية','استراتيجية'],
    4: ['خوارزمية','دبلوماسية','استثمار','مستودعات','اكتشافات','مصداقية','استدامة','تطوير','ابتكار','حضارة']
  };

  const fallingWordEl = document.getElementById('fallingWord');
  const crashZone = document.getElementById('crashZone');
  const wordInput = document.getElementById('wordInput');
  const submitBtn = document.getElementById('submitBtn');
  const statusEl = document.getElementById('status');
  const levelVal = document.getElementById('levelVal');
  const scoreVal = document.getElementById('scoreVal');
  const bestVal = document.getElementById('bestVal');
  const livesVal = document.getElementById('livesVal');
  const timerFill = document.getElementById('timerFill');
  const restartBtn = document.getElementById('restart');
  const hintBtn = document.getElementById('hintBtn');
  const hintCountEl = document.getElementById('hintCount');
  const wordLenNote = document.getElementById('wordLenNote');
  const impactEl = document.getElementById('impact');

  let level = 1;
  let score = 0;
  let best = 0;
  let lives = 3;
  let hints = 2;
  let currentWord = '';
  let scrambled = '';
  let fallDuration = 8000;
  let fallTimer = null;
  let tickTimer = null;
  let startTime = 0;
  let roundActive = false;

  function playSound(type) {
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      const now = ctx.currentTime;
      if (type === 'correct') {
        osc.frequency.setValueAtTime(500, now);
        osc.frequency.setValueAtTime(750, now + 0.08);
        osc.frequency.setValueAtTime(1000, now + 0.16);
        gain.gain.setValueAtTime(0.05, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
      } else if (type === 'crash') {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(180, now);
        osc.frequency.exponentialRampToValueAtTime(40, now + 0.4);
        gain.gain.setValueAtTime(0.08, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
      } else if (type === 'levelup') {
        osc.frequency.setValueAtTime(600, now);
        osc.frequency.setValueAtTime(900, now + 0.1);
        osc.frequency.setValueAtTime(1200, now + 0.2);
        gain.gain.setValueAtTime(0.05, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);
      } else if (type === 'wrong') {
        osc.frequency.setValueAtTime(200, now);
        gain.gain.setValueAtTime(0.04, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
      }
      osc.start(now);
      osc.stop(now + 0.5);
    } catch (e) {}
  }

  function shuffle(word) {
    let letters = word.split('');
    let attempts = 0;
    let result = word;
    while (result === word && attempts < 10) {
      for (let i = letters.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [letters[i], letters[j]] = [letters[j], letters[i]];
      }
      result = letters.join('');
      attempts++;
    }
    return result;
  }

  function tierForLevel(lvl) {
    if (lvl <= 2) return 1;
    if (lvl <= 5) return 2;
    if (lvl <= 8) return 3;
    return 4;
  }

  function pickWord() {
    const tier = tierForLevel(level);
    const pool = wordBank[tier];
    return pool[Math.floor(Math.random() * pool.length)];
  }

  function spawnSparks() {
    for (let i = 0; i < 14; i++) {
      const s = document.createElement('div');
      s.className = 'spark';
      const angle = Math.random() * Math.PI * 2;
      const dist = 20 + Math.random() * 30;
      s.style.setProperty('--dx', Math.cos(angle) * dist + 'px');
      s.style.setProperty('--dy', -Math.abs(Math.sin(angle) * dist) + 'px');
      s.style.left = '50%';
      s.style.background = Math.random() > 0.5 ? 'var(--flame-2)' : 'var(--flame-1)';
      crashZone.appendChild(s);
      setTimeout(() => s.remove(), 650);
    }
  }

  function startRound() {
    roundActive = true;
    currentWord = pickWord();
    scrambled = shuffle(currentWord);
    fallingWordEl.textContent = scrambled;
    fallingWordEl.style.transition = 'none';
    fallingWordEl.style.top = '10px';
    wordLenNote.textContent = 'عدد الحروف: ' + currentWord.length;
    wordInput.value = '';
    statusEl.className = 'status';
    statusEl.textContent = 'رتّب الحروف واكتب الكلمة قبل ما توصل الأرض!';

    // كل مستوى يكون أسرع وأصعب بشكل عشوائي شوي
    fallDuration = Math.max(2600, 8200 - level * 550 - Math.floor(Math.random() * 400));

    requestAnimationFrame(() => {
      fallingWordEl.style.transition = 'top ' + fallDuration + 'ms linear';
      fallingWordEl.style.top = '148px';
    });

    startTime = Date.now();
    clearInterval(tickTimer);
    tickTimer = setInterval(updateTimerBar, 50);

    clearTimeout(fallTimer);
    fallTimer = setTimeout(onCrash, fallDuration);

    wordInput.focus();
  }

  function updateTimerBar() {
    const elapsed = Date.now() - startTime;
    const pct = Math.max(0, 100 - (elapsed / fallDuration) * 100);
    timerFill.style.width = pct + '%';
  }

  function onCrash() {
    if (!roundActive) return;
    roundActive = false;
    clearInterval(tickTimer);
    spawnSparks();
    impactEl.classList.remove('show');
    void impactEl.offsetWidth;
    impactEl.classList.add('show');
    playSound('crash');
    lives--;
    updateLives();
    statusEl.className = 'status bad';
    statusEl.textContent = '💥 كراش! الكلمة كانت: ' + currentWord;

    if (lives <= 0) {
      endGame();
    } else {
      setTimeout(startRound, 1200);
    }
  }

  function onSubmit() {
    if (!roundActive) return;
    const guess = wordInput.value.trim();
    if (!guess) return;

    if (guess === currentWord) {
      roundActive = false;
      clearTimeout(fallTimer);
      clearInterval(tickTimer);
      score += level * 10;
      if (score > best) best = score;
      level++;
      scoreVal.textContent = score;
      bestVal.textContent = best;
      levelVal.textContent = level;
      statusEl.className = 'status ok';
      statusEl.textContent = '✅ صح! انتقلت للمستوى ' + level;
      playSound(level % 3 === 0 ? 'levelup' : 'correct');
      setTimeout(startRound, 900);
    } else {
      statusEl.className = 'status bad';
      statusEl.textContent = '❌ حاول مرة ثانية...';
      playSound('wrong');
    }
  }

  hintBtn.addEventListener('click', () => {
    if (hints <= 0 || !roundActive) return;
    hints--;
    hintCountEl.textContent = hints;
    if (hints === 0) hintBtn.disabled = true;
    statusEl.className = 'status';
    statusEl.textContent = '💡 أول حرف: "' + currentWord[0] + '" — وعدد الحروف ' + currentWord.length;
  });

  function updateLives() {
    livesVal.textContent = '❤️'.repeat(Math.max(lives, 0)) + '🖤'.repeat(3 - Math.max(lives, 0));
  }

  function endGame() {
    fallingWordEl.textContent = '💀';
    statusEl.className = 'status bad';
    statusEl.textContent = 'انتهت المحاولات! نتيجتك النهائية: ' + score + ' — اضغط إعادة للمحاولة من جديد';
    timerFill.style.width = '0%';
  }

  function resetGame() {
    level = 1;
    score = 0;
    lives = 3;
    hints = 2;
    hintBtn.disabled = false;
    hintCountEl.textContent = hints;
    scoreVal.textContent = score;
    levelVal.textContent = level;
    updateLives();
    startRound();
  }

  submitBtn.addEventListener('click', onSubmit);
  wordInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') onSubmit();
  });
  restartBtn.addEventListener('click', resetGame);

  updateLives();
  startRound();
})();
</script>
`;
// ᴍᴏᴅᴇ‌ʙʏ : https://t.me/YatoCoding
const handler = async (m, { conn }) => {
  try {
    await conn.relayMessage(
      m.chat,
      {
        messageContextInfo: {
          deviceListMetadata: {},
          deviceListMetadataVersion: 2,
          botMetadata: {}
        },
        botForwardedMessage: {
          message: {
            richResponseMessage: {
              messageType: 1,
              submessages: [
                {
                  messageType: 2,
                  messageText: '𝐒𝐀𝐀𝐃 𝐁𝐎𝐓 — كلمة كراش 💥'
                }
              ],
              unifiedResponse: {
                data: Buffer.from(
                  JSON.stringify({
                    response_id: 'yato-wordcrash-rich-html',
                    sections: [
                      {
                        view_model: {
                          primitive: {
                            __typename: 'GenAIaeacdsnwHtmlPrimitive',
                            payload: html,
                            trusted_sources: []
                          },
                          __typename: 'GenAISingleLayoutViewModel'
                        }
                      }
                    ]
                  })
                ).toString('base64')
              },
              contextInfo: {
                forwardingScore: 1,
                isForwarded: true,
                forwardedAiBotMessageInfo: {
                  botJid: '867051314767696@bot'
                },
                forwardOrigin: 4
              }
            }
          }
        }
      },
      {}
    );
  } catch (e) {
    console.error('[WORD CRASH GAME ERROR]', e);
    await m.reply('❌ فشل إرسال لعبة كلمة كراش.');
  }
};

handler.help = ['كلمة_كراش', 'wordcrash'];
handler.tags = ['game'];
handler.command = ['كلمة_كراش', 'كلمهكراش', 'wordcrash', 'كراش'];

export default handler;
