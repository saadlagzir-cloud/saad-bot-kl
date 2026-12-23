import { Buffer } from 'buffer'

const html = `
<style>
*{box-sizing:border-box;-webkit-tap-highlight-color:transparent;user-select:none}
body{margin:0;background:transparent;color:#e2e8f0;font-family:Arial,sans-serif}
@keyframes pulseBg{0%,100%{filter:brightness(1)}50%{filter:brightness(1.12)}}
@keyframes shake{0%,100%{transform:translate(0,0)}20%{transform:translate(-6px,3px)}40%{transform:translate(5px,-4px)}60%{transform:translate(-4px,-3px)}80%{transform:translate(4px,4px)}}
@keyframes flashGold{0%{box-shadow:0 0 0 #facc15}50%{box-shadow:0 0 40px #facc15}100%{box-shadow:0 0 0 #facc15}}
@keyframes pop{0%{transform:scale(0);opacity:1}100%{transform:scale(2.2);opacity:0}}
@keyframes floatUp{0%{transform:translateY(0);opacity:1}100%{transform:translateY(-26px);opacity:0}}
.app{max-width:380px;margin:auto;padding:16px;border-radius:26px;background:radial-gradient(circle at 50% 0,#164e63 0,#06111f 48%,#020617 100%);border:1px solid #22d3ee;box-shadow:0 0 25px #0891b2, inset 0 0 35px #082f49;text-align:center;animation:pulseBg 4s ease-in-out infinite}
.app.shake{animation:shake .35s ease}
.top{display:flex;align-items:center;justify-content:space-between;margin-bottom:12px}
.brand{text-align:left}.mini{font-size:9px;letter-spacing:3px;color:#67e8f9;font-weight:900}
.title{font-size:24px;font-weight:1000;letter-spacing:1px;color:#fff;text-shadow:0 0 12px #22d3ee}
.badge{padding:7px 10px;border-radius:12px;background:#082f49;border:1px solid #22d3ee;color:#67e8f9;font-size:10px;font-weight:900;transition:.2s}
.badge.gold{background:#78350f;border-color:#facc15;color:#fde68a}
.stats{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-bottom:11px}
.stat{padding:7px 2px;border-radius:12px;background:#071b2a;border:1px solid #155e75;color:#67e8f9;font-size:8px;font-weight:900;letter-spacing:.5px}
.stat b{display:block;color:#fff;font-size:16px;margin-top:4px;text-shadow:0 0 8px #22d3ee}
.combo{color:#fbbf24!important;text-shadow:0 0 8px #f59e0b!important}
.modes{display:flex;gap:6px;justify-content:center;margin-bottom:12px}
.mode{flex:1;padding:8px 3px;border-radius:9px;border:1px solid #155e75;background:#071b2a;color:#cbd5e1;font-size:10px;font-weight:900}
.mode.active{background:linear-gradient(135deg,#06b6d4,#0e7490);color:#fff;border-color:#a5f3fc;box-shadow:0 0 10px #06b6d4}
.arena{position:relative;padding:6px;border-radius:16px;background:linear-gradient(135deg,#22d3ee,#7c3aed,#f43f5e,#22d3ee);background-size:300% 300%;box-shadow:0 0 18px #0891b2;animation:pulseBg 6s linear infinite}
.grid{position:relative;display:grid;grid-template-columns:repeat(18,1fr);gap:1px;aspect-ratio:1;background:#020617;border-radius:11px;overflow:hidden}
.cell{background:rgba(8,47,73,.75);position:relative;transition:background .08s}
.cell:nth-child(odd){background:rgba(15,23,42,.82)}
.snake{background:linear-gradient(135deg,#34d399,#06b6d4);border-radius:5px;box-shadow:0 0 8px #2dd4bf}
.snake.tail{opacity:.55}
.head{background:#ecfeff;border-radius:9px;box-shadow:0 0 14px #67e8f9;z-index:2}
.head:after{content:'••';position:absolute;color:#082f49;font-size:9px;letter-spacing:2px;top:1px;left:2px}
.food{background:#fb7185;border-radius:50%;box-shadow:0 0 5px #fb7185,0 0 14px #f43f5e;transform:scale(.72)}
.food.gold{background:#facc15;box-shadow:0 0 6px #facc15,0 0 16px #f59e0b;animation:flashGold 1s infinite}
.food.blue{background:#38bdf8;box-shadow:0 0 6px #38bdf8,0 0 16px #0284c7}
.food.purple{background:#c084fc;box-shadow:0 0 6px #c084fc,0 0 16px #9333ea}
.particle{position:absolute;width:100%;height:100%;border-radius:50%;pointer-events:none;animation:pop .5s ease-out forwards}
.floater{position:absolute;font-size:9px;font-weight:900;color:#fde68a;pointer-events:none;animation:floatUp .7s ease-out forwards;text-shadow:0 0 6px #000;z-index:5}
.status{margin:13px 0 8px;min-height:17px;color:#a5f3fc;font-size:13px;font-weight:900;text-shadow:0 0 8px #0891b2}
.controls{display:grid;grid-template-columns:repeat(3,1fr);gap:7px;max-width:225px;margin:auto}
.key{height:41px;border:1px solid #0e7490;border-radius:12px;background:linear-gradient(145deg,#164e63,#082f49);color:#cffafe;font-size:20px;font-weight:900;box-shadow:0 3px 0 #042f3b}
.key:active{transform:translateY(2px);box-shadow:none;background:#0891b2}
.empty{visibility:hidden}
.actions{display:flex;gap:7px;margin-top:12px}
.action{flex:1;padding:10px;border:0;border-radius:11px;color:#fff;background:#0e7490;font-size:11px;font-weight:900}
.pause{background:#7c3aed}.new{background:#db2777}
.hint{margin-top:8px;font-size:9px;color:#475569;letter-spacing:.5px}
</style>
<div id="app" class="app">
 <div class="top"><div class="brand"><div class="mini">NEON ARCADE // 02</div><div class="title">◈ SAAD SNAKE ULTRA</div></div><div id="badge" class="badge">READY</div></div>
 <div class="stats">
  <div class="stat">SCORE<b id="score">0</b></div>
  <div class="stat">BEST<b id="best">0</b></div>
  <div class="stat">LEVEL<b id="level">1</b></div>
  <div class="stat">COMBO<b id="combo" class="combo">x1</b></div>
 </div>
 <div class="modes"><button id="easy" class="mode">EASY</button><button id="medium" class="mode active">MEDIUM</button><button id="hard" class="mode">HARD</button></div>
 <div class="arena"><div id="grid" class="grid"></div></div>
 <div id="status" class="status">Swipe or tap a direction to launch</div>
 <div class="controls"><button class="key empty">.</button><button id="up" class="key">▲</button><button class="key empty">.</button><button id="left" class="key">◀</button><button id="down" class="key">▼</button><button id="right" class="key">▶</button></div>
 <div class="actions"><button id="pause" class="action pause">PAUSE</button><button id="new" class="action new">NEW GAME</button></div>
 <div class="hint">🟡 Gold = x2 pts &nbsp; 🔵 Blue = slow-mo &nbsp; 🟣 Purple = shrink</div>
</div>
<script>
(function(){
var N=18,grid=document.getElementById('grid'),app=document.getElementById('app');
var snake,food,foodType,dir,next,score,best=0,level=1,combo=1,lastEatAt=0;
var running=false,paused=false,dead=false,timer=null,slowUntil=0,speed='MEDIUM';
var delays={EASY:210,MEDIUM:135,HARD:78};
var audioCtx=null;
function beep(freq,dur,type){try{
 if(!audioCtx)audioCtx=new (window.AudioContext||window.webkitAudioContext)();
 var o=audioCtx.createOscillator(),g=audioCtx.createGain();
 o.type=type||'square';o.frequency.value=freq;o.connect(g);g.connect(audioCtx.destination);
 g.gain.setValueAtTime(.06,audioCtx.currentTime);g.gain.exponentialRampToValueAtTime(.001,audioCtx.currentTime+dur);
 o.start();o.stop(audioCtx.currentTime+dur);
}catch(e){}}
function setup(){
 clearInterval(timer);
 snake=[{x:9,y:9},{x:8,y:9},{x:7,y:9}];
 dir={x:0,y:0};next={x:0,y:0};score=0;level=1;combo=1;slowUntil=0;
 running=false;paused=false;dead=false;
 app.className='app';
 document.getElementById('badge').className='badge';
 document.getElementById('badge').textContent='READY';
 status('Swipe or tap a direction to launch');
 placeFood();draw();
}
function placeFood(){
 var r=Math.random();
 foodType=r<.08?'gold':r<.18?'blue':r<.26?'purple':'normal';
 do{food={x:Math.floor(Math.random()*N),y:Math.floor(Math.random()*N)}}
 while(snake.some(function(p){return p.x===food.x&&p.y===food.y}));
}
function ix(p){return p.y*N+p.x}
function status(t){document.getElementById('status').textContent=t}
function spawnParticle(p,cls){
 var cell=grid.children[ix(p)];
 var d=document.createElement('div');
 d.className='particle';
 d.style.background=cls==='gold'?'#facc15':cls==='blue'?'#38bdf8':cls==='purple'?'#c084fc':'#fb7185';
 cell.appendChild(d);
 setTimeout(function(){d.remove()},500);
}
function floatText(p,txt){
 var cell=grid.children[ix(p)];
 var f=document.createElement('div');
 f.className='floater';f.textContent=txt;
 cell.appendChild(f);
 setTimeout(function(){f.remove()},700);
}
function draw(){
 var cells=grid.children;
 for(var i=0;i<cells.length;i++)cells[i].className='cell';
 cells[ix(food)].className='cell food'+(foodType!=='normal'?' '+foodType:'');
 snake.forEach(function(p,i){
  cells[ix(p)].className='cell '+(i===0?'head':(i===snake.length-1?'snake tail':'snake'));
 });
 document.getElementById('score').textContent=score;
 document.getElementById('best').textContent=best;
 document.getElementById('level').textContent=level;
 document.getElementById('combo').textContent='x'+combo;
}
function currentDelay(){
 var d=delays[speed];
 if(Date.now()<slowUntil)d=Math.round(d*1.7);
 return Math.max(45,d-(level-1)*6);
}
function restartTimer(){clearInterval(timer);timer=setInterval(tick,currentDelay())}
function start(){
 if(dead||paused)return;
 if(!running){running=true;document.getElementById('badge').textContent='LIVE';restartTimer()}
 dir=next;
}
function change(d){
 if(dead||paused)return;
 if(d.x===-dir.x&&d.y===-dir.y&&(dir.x||dir.y))return;
 next=d;start();
}
function tick(){
 if(!dir.x&&!dir.y)return;
 var h={x:snake[0].x+dir.x,y:snake[0].y+dir.y};
 if(h.x<0||h.x>=N||h.y<0||h.y>=N||snake.some(function(p){return p.x===h.x&&p.y===h.y})){over();return}
 snake.unshift(h);
 if(h.x===food.x&&h.y===food.y){
  eat();
 }else{
  snake.pop();
 }
 draw();
}
function eat(){
 var now=Date.now();
 combo=(now-lastEatAt<1800)?Math.min(combo+1,9):1;
 lastEatAt=now;
 var base=10,gained=base*combo,badge=document.getElementById('badge');
 if(foodType==='gold'){
  gained*=2;
  badge.className='badge gold';status('GOLDEN APPLE! Double points');
  beep(880,.12,'triangle');
  setTimeout(function(){badge.className='badge'},900);
 }else if(foodType==='blue'){
  slowUntil=now+4000;status('Slow-mo active');
  beep(220,.15,'sine');
  restartTimer();
 }else if(foodType==='purple'){
  var cut=Math.min(2,snake.length-3>0?2:0);
  for(var k=0;k<cut;k++)snake.pop();
  status('Shrink gem! -'+cut+' segments');
  beep(500,.1,'sawtooth');
 }else{
  status('Nice catch — combo x'+combo);
  beep(660,.08,'square');
 }
 score+=gained;
 if(score>best)best=score;
 var newLevel=Math.floor(score/60)+1;
 if(newLevel>level){level=newLevel;restartTimer();status('LEVEL UP! Level '+level);beep(990,.15,'triangle')}
 spawnParticle(food,foodType);
 floatText(food,'+'+gained);
 placeFood();
}
function over(){
 dead=true;running=false;clearInterval(timer);
 app.className='app shake';
 document.getElementById('badge').textContent='GAME OVER';
 status('GAME OVER — score '+score+' — press NEW GAME');
 beep(140,.3,'sawtooth');
}
function togglePause(){
 if(dead||!running)return;
 if(paused){paused=false;document.getElementById('badge').textContent='LIVE';status('Game resumed');restartTimer()}
 else{paused=true;document.getElementById('badge').textContent='PAUSED';status('Game paused');clearInterval(timer)}
}
function setSpeed(x){
 speed=x;
 ['easy','medium','hard'].forEach(function(id){
  document.getElementById(id).className='mode '+(id===x.toLowerCase()?'active':'');
 });
 if(running&&!paused)restartTimer();
}
function key(e){
 var k=e.key.toLowerCase();
 if(k==='arrowup'||k==='w')change({x:0,y:-1});
 else if(k==='arrowdown'||k==='s')change({x:0,y:1});
 else if(k==='arrowleft'||k==='a')change({x:-1,y:0});
 else if(k==='arrowright'||k==='d')change({x:1,y:0});
 else if(k==='p')togglePause();
}
for(var i=0;i<N*N;i++){var c=document.createElement('div');c.className='cell';grid.appendChild(c)}
document.getElementById('up').onclick=function(){change({x:0,y:-1})};
document.getElementById('down').onclick=function(){change({x:0,y:1})};
document.getElementById('left').onclick=function(){change({x:-1,y:0})};
document.getElementById('right').onclick=function(){change({x:1,y:0})};
document.getElementById('pause').onclick=togglePause;
document.getElementById('new').onclick=setup;
document.getElementById('easy').onclick=function(){setSpeed('EASY')};
document.getElementById('medium').onclick=function(){setSpeed('MEDIUM')};
document.getElementById('hard').onclick=function(){setSpeed('HARD')};
document.addEventListener('keydown',key);
var tsx=0,tsy=0;
grid.addEventListener('touchstart',function(e){var t=e.touches[0];tsx=t.clientX;tsy=t.clientY},{passive:true});
grid.addEventListener('touchend',function(e){
 var t=e.changedTouches[0],dx=t.clientX-tsx,dy=t.clientY-tsy;
 if(Math.max(Math.abs(dx),Math.abs(dy))<20)return;
 if(Math.abs(dx)>Math.abs(dy))change({x:dx>0?1:-1,y:0});
 else change({x:0,y:dy>0?1:-1});
},{passive:true});
setup();
})();
</script>`

const handler = async (m, { conn }) => {
  try {
    const data = Buffer.from(JSON.stringify({
      response_id: `saad-neon-snake-ultra-${Date.now()}`,
      sections: [{ view_model: { primitive: { __typename: 'GenAIaeacdsnwHtmlPrimitive', payload: html, trusted_sources: [] }, __typename: 'GenAISingleLayoutViewModel' } }]
    })).toString('base64')

    await conn.relayMessage(m.chat, {
      messageContextInfo: { deviceListMetadata: {}, deviceListMetadataVersion: 2, botMetadata: {} },
      botForwardedMessage: { message: { richResponseMessage: {
        messageType: 1,
        submessages: [{ messageType: 2, messageText: '◈ SAAD SNAKE ULTRA — NEON ARCADE' }],
        unifiedResponse: { data },
        contextInfo: { stanzaId: m.key?.id, participant: m.key?.participant || m.key?.remoteJid, quotedMessage: m.message || {}, forwardingScore: 1, isForwarded: true, forwardedAiBotMessageInfo: { botJid: conn.user?.jid || '' }, forwardOrigin: 4 }
      } } }
    }, { messageId: `saad-neon-snake-ultra-${Date.now()}` })
  } catch (error) {
    console.error('[SAAD NEON SNAKE ULTRA ERROR]', error)
    await m.reply(`Snake error: ${error.message}`)
  }
}

handler.command = ['دوده', 'snake', 'دودة']
handler.help = ['دوده']
handler.tags = ['games']

export default handler
