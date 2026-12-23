// pianotiles.js
// ᴍᴏᴅᴇ ʙʏ : https://t.me/YatoCoding
// 𝐒𝐀𝐀𝐃 𝐁𝐎𝐓 Piano Legend — Legendary redesign: combo system, glow tiles, real notes, styled game-over
// ESM Plugin for 𝐒𝐀𝐀𝐃 𝐁𝐎𝐓

const html = `
<style>
:root {
  --bg: #05060d;
  --card: rgba(14, 12, 26, 0.9);
  --board-bg: #08070f;
  --line: rgba(140, 100, 255, 0.22);
  --text: #f1edff;
  --muted: #a89fcf;
  --accent-1: #7c4dff;
  --accent-2: #00e5ff;
  --gold: #ffd166;
  --danger: #ff3d68;
  --shadow: 0 0 70px rgba(124, 77, 255, .28);
  --font: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif;
}

* { margin:0; padding:0; box-sizing:border-box; -webkit-tap-highlight-color:transparent; }

html, body {
  min-height: 100vh;
  background: transparent;
  color: var(--text);
  font-family: var(--font);
  user-select: none;
  overflow: hidden;
}

.stage {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 18px 12px;
  position: relative;
}

.stage::before {
  content: '';
  position: absolute;
  inset: -25%;
  background:
    radial-gradient(circle at 20% 20%, rgba(124,77,255,0.22), transparent 45%),
    radial-gradient(circle at 85% 80%, rgba(0,229,255,0.18), transparent 45%);
  filter: blur(36px);
  animation: glow-drift 7s ease-in-out infinite alternate;
  z-index: 0;
}

@keyframes glow-drift {
  from { transform: scale(1) translateY(0); }
  to { transform: scale(1.07) translateY(-2%); }
}

.card {
  position: relative;
  z-index: 1;
  width: 100%;
  max-width: 370px;
  background: var(--card);
  backdrop-filter: blur(16px);
  border: 1px solid var(--line);
  border-radius: 24px;
  padding: 16px;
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
  font-size: 18px;
  font-weight: 800;
  background: linear-gradient(90deg, var(--accent-1), var(--accent-2));
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}

.hud {
  display: flex;
  gap: 10px;
  align-items: center;
}

.score-box {
  font-size: 15px;
  font-weight: 800;
  color: var(--accent-2);
  text-shadow: 0 0 10px rgba(0,229,255,0.5);
}

.combo-box {
  font-size: 11px;
  font-weight: 800;
  color: var(--gold);
  background: rgba(255,209,102,0.12);
  border: 1px solid var(--gold);
  border-radius: 20px;
  padding: 3px 9px;
  opacity: 0;
  transform: scale(0.8);
  transition: all .15s ease;
}

.combo-box.show { opacity: 1; transform: scale(1); }

.best-row {
  display: flex;
  justify-content: space-between;
  font-size: 11px;
  color: var(--muted);
  margin-bottom: 10px;
}

.best-row span b { color: var(--text); }

.board {
  position: relative;
  width: 100%;
  height: 330px;
  background:
    linear-gradient(180deg, transparent 0%, rgba(255,61,104,0.05) 88%, rgba(255,61,104,0.12) 100%),
    var(--board-bg);
  border: 1px solid var(--line);
  border-radius: 16px;
  overflow: hidden;
  display: grid;
  grid-template-columns: repeat(4, 1fr);
}

.column {
  position: relative;
  border-right: 1px solid var(--line);
  height: 100%;
}

.column:last-child { border-right: 0; }

.hit-line {
  position: absolute;
  bottom: 46px;
  left: 0;
  right: 0;
  height: 2px;
  background: repeating-linear-gradient(90deg, var(--accent-2) 0 8px, transparent 8px 16px);
  opacity: 0.5;
  z-index: 2;
  grid-column: 1 / -1;
}

.tile {
  position: absolute;
  width: calc(100% - 6px);
  left: 3px;
  height: 78px;
  border-radius: 10px;
  cursor: pointer;
  box-shadow: 0 6px 16px rgba(0,0,0,0.4);
  background: linear-gradient(180deg, var(--accent-1), #4a2fd6);
  border: 1px solid rgba(255,255,255,0.08);
  transition: opacity .12s ease, transform .12s ease;
}

.tile.hit {
  background: linear-gradient(180deg, var(--accent-2), #0088a3);
  opacity: 0;
  transform: scale(0.85);
}

.tile.missed {
  background: linear-gradient(180deg, var(--danger), #7a0d28);
}

.tap-burst {
  position: absolute;
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: var(--accent-2);
  pointer-events: none;
  animation: burst .45s ease-out forwards;
  z-index: 3;
}

@keyframes burst {
  to { transform: translate(var(--dx), var(--dy)) scale(0.2); opacity: 0; }
}

.btn {
  width: 100%;
  margin-top: 14px;
  border: 0;
  background: linear-gradient(90deg, var(--accent-1), var(--accent-2));
  color: #050318;
  font-size: 16px;
  font-weight: 800;
  border-radius: 14px;
  padding: 13px 0;
  cursor: pointer;
}

.btn:active { transform: scale(0.97); }

.footer {
  text-align: center;
  margin-top: 12px;
  font-size: 11px;
  color: var(--muted);
}

.overlay {
  position: fixed;
  inset: 0;
  background: rgba(5, 6, 13, 0.7);
  backdrop-filter: blur(6px);
  display: none;
  align-items: center;
  justify-content: center;
  z-index: 50;
}

.overlay.show { display: flex; }

.modal {
  width: 90%;
  max-width: 320px;
  background: var(--card);
  border: 1px solid var(--line);
  border-radius: 20px;
  padding: 22px;
  text-align: center;
  box-shadow: var(--shadow);
  animation: modal-pop .3s ease;
}

@keyframes modal-pop {
  from { opacity: 0; transform: scale(0.85); }
  to { opacity: 1; transform: scale(1); }
}

.modal h2 {
  font-size: 20px;
  margin-bottom: 6px;
  background: linear-gradient(90deg, var(--accent-1), var(--accent-2));
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}

.modal p { color: var(--muted); font-size: 13px; margin-bottom: 14px; }

.modal .final-score {
  font-size: 34px;
  font-weight: 800;
  color: var(--gold);
  text-shadow: 0 0 16px rgba(255,209,102,0.5);
  margin-bottom: 4px;
}

.modal .new-best {
  font-size: 12px;
  color: var(--accent-2);
  font-weight: 700;
  min-height: 16px;
  margin-bottom: 10px;
}
</style>

<main class="stage">
  <div class="card">
    <div class="header">
      <div class="title">🎹 𝐒𝐀𝐀𝐃 𝐁𝐎𝐓 Piano Legend</div>
      <div class="hud">
        <div class="combo-box" id="comboBox">x2</div>
        <div class="score-box">النقاط: <span id="score">0</span></div>
      </div>
    </div>

    <div class="best-row">
      <span>أفضل نتيجة: <b id="bestScore">0</b></span>
      <span>السرعة: <b id="speedLabel">1.0x</b></span>
    </div>

    <div class="board" id="board">
      <div class="hit-line"></div>
      <div class="column" id="col0"></div>
      <div class="column" id="col1"></div>
      <div class="column" id="col2"></div>
      <div class="column" id="col3"></div>
    </div>

    <button class="btn" id="startBtn">▶️ ابدأ اللعبة</button>
    <div class="footer">𝐒𝐀𝐀𝐃 𝐁𝐎𝐓 — Legendary Rhythm Engine</div>
  </div>

  <div class="overlay" id="overlay">
    <div class="modal">
      <h2>💥 انتهت الجولة!</h2>
      <div class="final-score" id="finalScore">0</div>
      <div class="new-best" id="newBestNote"></div>
      <p>جاهز لتحطيم رقمك القياسي؟</p>
      <button class="btn" id="retryBtn">🔄 إعادة اللعب</button>
    </div>
  </div>
</main>

<script>
(() => {
  const scoreEl = document.getElementById('score');
  const bestScoreEl = document.getElementById('bestScore');
  const speedLabelEl = document.getElementById('speedLabel');
  const comboBox = document.getElementById('comboBox');
  const startBtn = document.getElementById('startBtn');
  const overlay = document.getElementById('overlay');
  const finalScoreEl = document.getElementById('finalScore');
  const newBestNote = document.getElementById('newBestNote');
  const retryBtn = document.getElementById('retryBtn');
  const board = document.getElementById('board');
  const columns = [
    document.getElementById('col0'),
    document.getElementById('col1'),
    document.getElementById('col2'),
    document.getElementById('col3')
  ];

  let score = 0;
  let best = 0;
  let combo = 0;
  let isPlaying = false;
  let gameInterval = null;
  let speed = 4;
  let tiles = [];
  const boardHeight = 330;
  const hitLineY = boardHeight - 46;

  const freqs = [261.63, 293.66, 329.63, 349.23, 392.00, 440.00, 493.88, 523.25];

  function playNote(freq) {
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      gain.gain.setValueAtTime(0.11, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.3);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.3);
    } catch (e) {}
  }

  function playCrash() {
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(160, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(40, ctx.currentTime + 0.4);
      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.45);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.5);
    } catch (e) {}
  }

  function burstAt(col, x) {
    for (let i = 0; i < 8; i++) {
      const b = document.createElement('div');
      b.className = 'tap-burst';
      const angle = Math.random() * Math.PI * 2;
      const dist = 16 + Math.random() * 22;
      b.style.setProperty('--dx', Math.cos(angle) * dist + 'px');
      b.style.setProperty('--dy', Math.sin(angle) * dist + 'px');
      b.style.left = x + 'px';
      b.style.bottom = '44px';
      col.appendChild(b);
      setTimeout(() => b.remove(), 500);
    }
  }

  function spawnTile() {
    const colIdx = Math.floor(Math.random() * 4);
    const tile = document.createElement('div');
    tile.className = 'tile';
    tile.style.top = '-80px';
    columns[colIdx].appendChild(tile);

    const tileObj = { el: tile, y: -80, col: colIdx, clicked: false };
    tiles.push(tileObj);

    tile.onclick = () => {
      if (!isPlaying || tileObj.clicked) return;
      tileObj.clicked = true;
      tile.classList.add('hit');
      score += 10;
      combo++;
      scoreEl.textContent = score;
      if (combo >= 2) {
        comboBox.textContent = 'x' + combo;
        comboBox.classList.add('show');
      }
      burstAt(columns[colIdx], 0);
      playNote(freqs[score % freqs.length]);
      if (score % 50 === 0) {
        speed += 0.5;
        speedLabelEl.textContent = (speed / 4).toFixed(1) + 'x';
      }
    };
  }

  function update() {
    for (let i = tiles.length - 1; i >= 0; i--) {
      const t = tiles[i];
      t.y += speed;
      t.el.style.top = t.y + 'px';

      if (t.y > boardHeight) {
        if (!t.clicked) {
          t.el.classList.add('missed');
          endGame();
          return;
        }
        t.el.remove();
        tiles.splice(i, 1);
      }
    }
  }

  function startGame() {
    score = 0;
    combo = 0;
    speed = 4;
    isPlaying = true;
    scoreEl.textContent = '0';
    speedLabelEl.textContent = '1.0x';
    comboBox.classList.remove('show');
    startBtn.style.display = 'none';
    overlay.classList.remove('show');

    tiles.forEach(t => t.el.remove());
    tiles = [];

    let spawnCounter = 0;
    gameInterval = setInterval(() => {
      update();
      spawnCounter++;
      if (spawnCounter % 30 === 0) {
        spawnTile();
      }
    }, 1000 / 60);
  }

  function endGame() {
    isPlaying = false;
    clearInterval(gameInterval);
    playCrash();
    combo = 0;
    comboBox.classList.remove('show');

    let isNewBest = false;
    if (score > best) {
      best = score;
      bestScoreEl.textContent = best;
      isNewBest = true;
    }

    finalScoreEl.textContent = score;
    newBestNote.textContent = isNewBest ? '🏆 رقم قياسي جديد!' : '';
    overlay.classList.add('show');
    startBtn.style.display = 'block';
    startBtn.textContent = '🔄 إعـادة اللعـب';
  }

  startBtn.onclick = startGame;
  retryBtn.onclick = startGame;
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
                  messageText: '𝐒𝐀𝐀𝐃 𝐁𝐎𝐓 Piano Legend 🎹'
                }
              ],
              unifiedResponse: {
                data: Buffer.from(
                  JSON.stringify({
                    response_id: 'saad-pianolegend-rich-html',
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
    console.error('[PIANO LEGEND ERROR]', e);
    await m.reply('❌ فشل إرسال واجهة لعبة البيانو.');
  }
};

handler.help = ['بيانو', 'piano'];
handler.tags = ['game'];
handler.command = ['بيانو', 'piano', 'pianolegend', 'بيانو_اسطوري'];

export default handler;
