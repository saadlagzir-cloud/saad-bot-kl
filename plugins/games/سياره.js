// racegame.js
// ᴍᴏᴅᴇ ʙʏ : https://t.me/YatoCoding
// 𝐒𝐀𝐀𝐃 𝐁𝐎𝐓 Speed Rivals — car racing game with a garage/car-selection screen, upgrades, particle FX
// Sent via the standard relayMessage rich-HTML flow (no forged sender-key / verification data)
// ESM Plugin for 𝐒𝐀𝐀𝐃 𝐁𝐎𝐓

const html = `<style>
:root {
  --bg: #070a12;
  --card: rgba(16, 20, 32, 0.92);
  --panel: rgba(28, 34, 50, 0.65);
  --line: rgba(0, 200, 255, 0.22);
  --text: #eef2ff;
  --muted: #8a94b8;
  --accent: #00e5ff;
  --gold: #ffd75e;
  --danger: #ff4d5e;
  --ok: #2ee68c;
  --shadow: 0 25px 60px rgba(0,0,0,.5);
  --font: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif;
}
* { box-sizing: border-box; margin: 0; padding: 0; font-family: var(--font); user-select: none; -webkit-user-select: none; -webkit-tap-highlight-color: transparent; }
html, body { width: 100%; background: transparent; color: var(--text); direction: rtl; }

.stage { min-height: 100vh; display: flex; align-items: center; justify-content: center; padding: 16px 10px; position: relative; overflow: hidden; }
.stage::before {
  content: '';
  position: absolute; inset: -30%;
  background: radial-gradient(circle at 20% 20%, rgba(0,229,255,0.16), transparent 45%),
              radial-gradient(circle at 85% 80%, rgba(255,215,94,0.12), transparent 45%);
  filter: blur(40px); animation: drift 9s ease-in-out infinite alternate; z-index: 0;
}
@keyframes drift { from { transform: scale(1) translateY(0); } to { transform: scale(1.08) translateY(-2%); } }

.card { position: relative; z-index: 1; width: 100%; max-width: 380px; background: var(--card); backdrop-filter: blur(16px); border: 1px solid var(--line); border-radius: 22px; padding: 16px; box-shadow: var(--shadow); }

.header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; }
.title { font-size: 16px; font-weight: 800; background: linear-gradient(90deg, var(--accent), var(--gold)); -webkit-background-clip: text; background-clip: text; color: transparent; }
.wallet { font-size: 13px; font-weight: 800; color: var(--gold); background: rgba(255,215,94,0.1); border: 1px solid var(--gold); border-radius: 20px; padding: 4px 10px; }

/* ---------- GARAGE ---------- */
.garage-list { display: flex; flex-direction: column; gap: 10px; margin-bottom: 14px; max-height: 300px; overflow-y: auto; }
.car-card { display: flex; align-items: center; gap: 12px; background: var(--panel); border: 1px solid var(--line); border-radius: 14px; padding: 10px; cursor: pointer; transition: border-color .15s ease, transform .1s ease; }
.car-card.selected { border-color: var(--accent); box-shadow: 0 0 0 1px var(--accent) inset; }
.car-card.locked { opacity: 0.5; }
.car-card:active { transform: scale(0.98); }
.car-swatch { width: 46px; height: 46px; border-radius: 12px; flex-shrink: 0; display: flex; align-items: center; justify-content: center; font-size: 22px; box-shadow: inset 0 0 12px rgba(0,0,0,0.35); }
.car-meta { flex: 1; min-width: 0; }
.car-name { font-size: 14px; font-weight: 800; }
.car-stats { display: flex; gap: 10px; font-size: 10px; color: var(--muted); margin-top: 3px; }
.car-price { font-size: 12px; font-weight: 800; color: var(--gold); }
.car-price.owned { color: var(--ok); }

.start-btn { width: 100%; border: 0; background: linear-gradient(90deg, var(--accent), #0aa8ff); color: #001a22; font-size: 15px; font-weight: 800; border-radius: 14px; padding: 13px 0; cursor: pointer; }
.start-btn:active { transform: scale(0.97); }
.start-btn:disabled { opacity: 0.4; }

/* ---------- RACE ---------- */
.race-wrap { display: none; }
.race-wrap.active { display: block; }
.garage-wrap.hidden { display: none; }

.viewport { position: relative; width: 100%; height: 250px; border-radius: 14px; overflow: hidden; border: 2px solid var(--line); background: #000; margin-bottom: 12px; }
canvas { width: 100%; height: 100%; display: block; }

.hud { position: absolute; top: 8px; left: 8px; right: 8px; display: flex; justify-content: space-between; font-family: monospace; font-size: 10px; font-weight: 800; z-index: 10; pointer-events: none; text-shadow: 1px 1px 3px #000; }
.hud .money { color: var(--gold); }
.hud .dist { color: var(--accent); }
.hud .remain { color: var(--danger); }
.hud .pos { color: #fff; }

.speed-bar-wrap { position: absolute; bottom: 8px; left: 8px; width: 70px; height: 6px; background: rgba(255,255,255,0.15); border-radius: 6px; overflow: hidden; z-index: 10; }
.speed-bar-fill { height: 100%; width: 0%; background: linear-gradient(90deg, var(--ok), var(--gold), var(--danger)); }

.overlay { position: absolute; inset: 0; background: rgba(4,6,14,0.88); display: none; flex-direction: column; justify-content: center; align-items: center; z-index: 20; text-align: center; padding: 20px; }
.overlay.show { display: flex; }
.overlay h2 { font-size: 22px; margin-bottom: 6px; }
.overlay p { font-size: 13px; color: var(--muted); margin-bottom: 16px; }
.btn-restart { background: linear-gradient(90deg, var(--accent), #0aa8ff); color: #001a22; padding: 10px 22px; border: none; border-radius: 10px; font-weight: 800; cursor: pointer; }
.btn-garage { background: transparent; color: var(--muted); border: 1px solid var(--line); padding: 8px 16px; border-radius: 10px; font-weight: 700; cursor: pointer; margin-top: 8px; font-size: 12px; }

.controls-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px; }
.btn { background: var(--panel); border: 1px solid var(--line); color: var(--text); padding: 13px 0; border-radius: 10px; font-size: 13px; font-weight: 800; cursor: pointer; touch-action: manipulation; }
.btn:active { background: rgba(0,229,255,0.15); }
.btn-acc { grid-column: span 3; background: linear-gradient(90deg, var(--ok), #17b56e); color: #04150a; font-size: 15px; padding: 13px 0; }
.btn-back-garage { grid-column: span 3; background: transparent; border: 1px solid var(--line); color: var(--muted); margin-top: 6px; font-size: 11px; padding: 8px 0; }

.footer { text-align: center; margin-top: 10px; font-size: 10px; color: var(--muted); }
</style>

<div class="stage">
  <div class="card">
    <div class="header">
      <div class="title">🏎️ 𝐒𝐀𝐀𝐃 𝐁𝐎𝐓 Speed Rivals</div>
      <div class="wallet">💰 $<span id="walletVal">0</span></div>
    </div>

    <!-- GARAGE -->
    <div class="garage-wrap" id="garageWrap">
      <div class="garage-list" id="garageList"></div>
      <button class="start-btn" id="startRaceBtn">🏁 ابدأ السباق</button>
    </div>

    <!-- RACE -->
    <div class="race-wrap" id="raceWrap">
      <div class="viewport">
        <div class="hud">
          <span class="money">💰 $<span id="money">0</span></span>
          <span class="dist">🏁 <span id="dist">0</span>م</span>
          <span class="remain">⏳ <span id="remain">2000</span>م</span>
          <span class="pos">المركز: <span id="pos">5/5</span></span>
        </div>
        <div class="speed-bar-wrap"><div class="speed-bar-fill" id="speedBarFill"></div></div>
        <div class="overlay" id="gameOverlay">
          <h2 id="overlayTitle">GAME OVER</h2>
          <p id="overlaySub">لقد تحطمت سيارتك!</p>
          <button class="btn-restart" id="btnRestart">إعادة السباق 🔄</button>
          <button class="btn-garage" id="btnBackGarage2">🚗 الجراج</button>
        </div>
        <canvas id="raceCanvas" width="320" height="250"></canvas>
      </div>

      <div class="controls-grid">
        <button class="btn" id="btnLeft">⬅️ يسار</button>
        <button class="btn" id="btnBrake">🛑 فرامل</button>
        <button class="btn" id="btnRight">➡️ يمين</button>
        <button class="btn btn-acc" id="btnGas">⚡ تسريع (GAS)</button>
        <button class="btn btn-back-garage" id="btnBackGarage">🚗 رجوع للجراج</button>
      </div>
    </div>

    <div class="footer">𝐒𝐀𝐀𝐃 𝐁𝐎𝐓 — Speed Rivals Engine</div>
  </div>
</div>

<script>
(function(){
  const cars = [
    { name: 'الأساسية', icon: '🚗', maxSpeed: 4.5, accel: 0.10, handling: 0.85, color: '#ff5252', cost: 0 },
    { name: 'الرياضية',  icon: '🏎️', maxSpeed: 6.5, accel: 0.15, handling: 1.00, color: '#00e5ff', cost: 150 },
    { name: 'السوبر',    icon: '🚙', maxSpeed: 9.0, accel: 0.22, handling: 1.15, color: '#ffeb3b', cost: 400 },
    { name: 'الهايبر',   icon: '🚀', maxSpeed: 12.0, accel: 0.30, handling: 1.3, color: '#d500f9', cost: 1000 }
  ];

  let wallet = 0;
  let ownedIdx = [0];
  let selectedIdx = 0;

  const walletVal = document.getElementById('walletVal');
  const garageWrap = document.getElementById('garageWrap');
  const raceWrap = document.getElementById('raceWrap');
  const garageList = document.getElementById('garageList');
  const startRaceBtn = document.getElementById('startRaceBtn');

  function renderGarage() {
    walletVal.textContent = wallet;
    garageList.innerHTML = '';
    cars.forEach((c, i) => {
      const owned = ownedIdx.includes(i);
      const div = document.createElement('div');
      div.className = 'car-card' + (i === selectedIdx ? ' selected' : '') + (!owned ? ' locked' : '');
      div.innerHTML =
        '<div class="car-swatch" style="background:' + c.color + '22;border:1px solid ' + c.color + '">' + c.icon + '</div>' +
        '<div class="car-meta">' +
          '<div class="car-name">' + c.name + '</div>' +
          '<div class="car-stats"><span>⚡ ' + c.maxSpeed + '</span><span>🚀 ' + c.accel.toFixed(2) + '</span><span>🎯 ' + c.handling.toFixed(2) + '</span></div>' +
        '</div>' +
        '<div class="car-price' + (owned ? ' owned' : '') + '">' + (owned ? (i === selectedIdx ? '✅ مختارة' : 'تملكها') : '$' + c.cost) + '</div>';
      div.addEventListener('click', () => {
        if (owned) {
          selectedIdx = i;
          renderGarage();
        } else if (wallet >= c.cost) {
          wallet -= c.cost;
          ownedIdx.push(i);
          selectedIdx = i;
          renderGarage();
        } else {
          alert('❌ ما عندك فلوس كافية! تحتاج $' + c.cost);
        }
      });
      garageList.appendChild(div);
    });
  }

  startRaceBtn.addEventListener('click', () => {
    garageWrap.classList.add('hidden');
    raceWrap.classList.add('active');
    startRace();
  });

  function backToGarage() {
    raceWrap.classList.remove('active');
    garageWrap.classList.remove('hidden');
    renderGarage();
  }
  document.getElementById('btnBackGarage').addEventListener('click', backToGarage);
  document.getElementById('btnBackGarage2').addEventListener('click', backToGarage);

  /* ============ RACE ENGINE ============ */
  const canvas = document.getElementById('raceCanvas');
  const ctx = canvas.getContext('2d');
  const overlay = document.getElementById('gameOverlay');
  const overlayTitle = document.getElementById('overlayTitle');
  const overlaySub = document.getElementById('overlaySub');
  const speedBarFill = document.getElementById('speedBarFill');

  let playerX = 0, playerSpeed = 0, distance = 0;
  let gameOver = false, gameWon = false, raceInterval = null;
  const finishDistance = 2000;
  let isGas = false, isBrake = false, moveDir = 0;
  let particles = [];
  let rivals = [];

  function freshRivals() {
    return [
      { x: -0.5, y: -200, speed: 3.5, color: '#4caf50' },
      { x: -0.2, y: -420, speed: 4.0, color: '#ff9800' },
      { x: 0.2, y: -640, speed: 3.8, color: '#9c27b0' },
      { x: 0.5, y: -860, speed: 4.2, color: '#00bcd4' }
    ];
  }

  function resetGame() {
    playerX = 0; playerSpeed = 0; distance = 0;
    gameOver = false; gameWon = false;
    overlay.classList.remove('show');
    rivals = freshRivals();
    particles = [];
  }

  function startRace() {
    resetGame();
    if (raceInterval) clearInterval(raceInterval);
    raceInterval = setInterval(render, 30);
  }

  function triggerGameOver() {
    gameOver = true;
    overlayTitle.textContent = '💥 تحطمت السيارة!';
    overlayTitle.style.color = '#ff4d5e';
    overlaySub.textContent = 'اصطدمت بمنافس — حاول مرة ثانية';
    overlay.classList.add('show');
  }

  function triggerWin(rank) {
    gameWon = true;
    const reward = (6 - rank) * 100;
    wallet += reward;
    overlayTitle.textContent = '🏁 وصلت للنهاية!';
    overlayTitle.style.color = '#2ee68c';
    overlaySub.textContent = 'المركز: ' + rank + ' | المكافأة: $' + reward;
    overlay.classList.add('show');
  }

  function spawnExhaust(x, y) {
    for (let i = 0; i < 2; i++) {
      particles.push({ x: x + (Math.random() - 0.5) * 8, y: y + 20, vx: (Math.random() - 0.5) * 0.6, vy: 1.5 + Math.random(), life: 1, s: 3 + Math.random() * 3 });
    }
  }

  function updatePhysics() {
    if (gameOver || gameWon) return;
    const car = cars[selectedIdx];

    if (isGas) playerSpeed = Math.min(car.maxSpeed, playerSpeed + car.accel);
    else if (isBrake) playerSpeed = Math.max(0, playerSpeed - 0.25);
    else playerSpeed = Math.max(0, playerSpeed - 0.05);

    playerX += moveDir * 0.04 * car.handling * (playerSpeed / car.maxSpeed + 0.2);
    playerX = Math.max(-0.85, Math.min(0.85, playerX));

    distance += playerSpeed;
    wallet += Math.floor(playerSpeed * 0.02);

    const remainDist = Math.max(0, finishDistance - Math.floor(distance));
    let rank = 1;
    const playerY = canvas.height - 45;
    const pW = 32, pH = 48;
    const pX = (canvas.width / 2) + (playerX * (canvas.width * 0.4));

    rivals.forEach(r => {
      r.y += r.speed - playerSpeed;
      if (r.y < -1000 && distance < finishDistance - 200) r.y += 1200;
      if (r.y > 700) r.y -= 1200;
      if (r.y < playerY) rank++;

      if (r.y > playerY - pH && r.y < playerY + pH) {
        const scale = Math.max(0.2, Math.min(1, r.y / canvas.height));
        const rX = (canvas.width / 2) + (r.x * (canvas.width * 0.4) * (r.y / canvas.height));
        const rW = 32 * scale;
        if (Math.abs(pX - rX) < (pW + rW) / 2.2) triggerGameOver();
      }
    });

    if (isGas && playerSpeed > 1) spawnExhaust(pX, playerY);

    if (distance >= finishDistance && !gameWon) triggerWin(rank);

    document.getElementById('money').textContent = wallet;
    document.getElementById('pos').textContent = rank + '/5';
    document.getElementById('dist').textContent = Math.floor(distance);
    document.getElementById('remain').textContent = remainDist;
    speedBarFill.style.width = (playerSpeed / car.maxSpeed * 100) + '%';
    walletVal.textContent = wallet;
  }

  function drawRoad() {
    const g = ctx.createLinearGradient(0, 0, 0, canvas.height);
    g.addColorStop(0, '#0e3d1f'); g.addColorStop(1, '#1b5e20');
    ctx.fillStyle = g; ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = '#20242c';
    ctx.beginPath();
    ctx.moveTo(canvas.width * 0.35, 0);
    ctx.lineTo(canvas.width * 0.65, 0);
    ctx.lineTo(canvas.width * 0.95, canvas.height);
    ctx.lineTo(canvas.width * 0.05, canvas.height);
    ctx.fill();

    ctx.strokeStyle = 'rgba(255,255,255,0.85)';
    ctx.lineWidth = 2;
    const offset = (distance * 2) % 40;
    for (let y = 0; y < canvas.height; y += 40) {
      const drawY = y + offset;
      const scale = drawY / canvas.height;
      ctx.beginPath();
      ctx.moveTo(canvas.width / 2, drawY);
      ctx.lineTo(canvas.width / 2, drawY + 15 * scale);
      ctx.stroke();
    }

    const finishY = canvas.height - (finishDistance - distance);
    if (finishY > 0 && finishY < canvas.height) {
      ctx.fillStyle = '#fff';
      for (let i = 0; i < 10; i++) {
        if (i % 2 === 0) ctx.fillRect(canvas.width * 0.1 + (i * 25), finishY, 25, 10);
      }
    }
  }

  function drawCar(xRel, yPos, color, isPlayer) {
    const scale = isPlayer ? 1 : Math.max(0.2, Math.min(1, yPos / canvas.height));
    const screenY = isPlayer ? canvas.height - 45 : yPos;
    const screenX = (canvas.width / 2) + (xRel * (canvas.width * 0.4) * (screenY / canvas.height));
    const w = 32 * scale, h = 48 * scale;

    ctx.save();
    ctx.translate(screenX, screenY);
    ctx.shadowColor = color; ctx.shadowBlur = isPlayer ? 14 : 6;

    ctx.fillStyle = '#000';
    ctx.fillRect(-w/2 - 3, -h/2 + 4, 4, 10 * scale);
    ctx.fillRect(w/2 - 1, -h/2 + 4, 4, 10 * scale);
    ctx.fillRect(-w/2 - 3, h/2 - 14, 4, 10 * scale);
    ctx.fillRect(w/2 - 1, h/2 - 14, 4, 10 * scale);

    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.roundRect(-w/2, -h/2, w, h, [6 * scale]);
    ctx.fill();
    ctx.shadowBlur = 0;

    ctx.fillStyle = '#111';
    ctx.fillRect(-w/3, -h/4, (w*2)/3, h/3);

    ctx.fillStyle = isPlayer ? '#00e5ff' : '#ff1744';
    ctx.fillRect(-w/3, -h/2 + 2, 6 * scale, 3);
    ctx.fillRect(w/3 - 6 * scale, -h/2 + 2, 6 * scale, 3);

    ctx.restore();
  }

  function drawParticles() {
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx; p.y += p.vy; p.life -= 0.05;
      if (p.life <= 0) { particles.splice(i, 1); continue; }
      ctx.globalAlpha = Math.max(p.life, 0);
      ctx.fillStyle = '#bbb';
      ctx.beginPath(); ctx.arc(p.x, p.y, p.s, 0, 7); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function render() {
    updatePhysics();
    drawRoad();
    rivals.forEach(r => { if (r.y > 0 && r.y < canvas.height) drawCar(r.x, r.y, r.color, false); });
    drawParticles();
    drawCar(playerX, 0, cars[selectedIdx].color, true);
  }

  function bindBtn(id, startFn, endFn) {
    const el = document.getElementById(id);
    if (!el) return;
    el.addEventListener('touchstart', e => { e.preventDefault(); startFn(); }, { passive: false });
    el.addEventListener('touchend', e => { e.preventDefault(); endFn(); }, { passive: false });
    el.addEventListener('mousedown', startFn);
    el.addEventListener('mouseup', endFn);
  }

  bindBtn('btnGas', () => { isGas = true; }, () => { isGas = false; });
  bindBtn('btnBrake', () => { isBrake = true; }, () => { isBrake = false; });
  bindBtn('btnLeft', () => { moveDir = -1; }, () => { moveDir = 0; });
  bindBtn('btnRight', () => { moveDir = 1; }, () => { moveDir = 0; });

  document.getElementById('btnRestart').addEventListener('click', () => { resetGame(); });

  renderGarage();
})();
</script>`;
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
                { messageType: 2, messageText: '𝐒𝐀𝐀𝐃 𝐁𝐎𝐓 Speed Rivals 🏎️' }
              ],
              unifiedResponse: {
                data: Buffer.from(
                  JSON.stringify({
                    response_id: 'saad-speedrivals-rich-html',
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
                forwardedAiBotMessageInfo: { botJid: '867051314767696@bot' },
                forwardOrigin: 4
              }
            }
          }
        }
      },
      {}
    );
    await m.react('🏎️');
  } catch (e) {
    console.error('[RACE GAME ERROR]', e);
    await m.reply('❌ فشل إرسال لعبة السباق.');
  }
};

handler.help = ['race', 'سباق'];
handler.tags = ['games'];
handler.command = /^(race|سباق)$/i;

export default handler;
