import { Buffer } from 'buffer'

const gameHtml = `
<style>
*{box-sizing:border-box;-webkit-tap-highlight-color:transparent;user-select:none}
body{margin:0;background:transparent;color:#e2e8f0;font-family:Arial,sans-serif}
@keyframes pulseBg{0%,100%{filter:brightness(1)}50%{filter:brightness(1.12)}}
@keyframes shake{0%,100%{transform:translate(0,0)}20%{transform:translate(-6px,3px)}40%{transform:translate(5px,-4px)}60%{transform:translate(-4px,-3px)}80%{transform:translate(4px,4px)}}
@keyframes pop{0%{transform:scale(.4);opacity:.4}60%{transform:scale(1.12)}100%{transform:scale(1);opacity:1}}
@keyframes merge{0%{transform:scale(1)}30%{transform:scale(1.22)}100%{transform:scale(1)}}
@keyframes floatUp{0%{transform:translateY(0);opacity:1}100%{transform:translateY(-30px);opacity:0}}
@keyframes win{0%,100%{box-shadow:0 0 20px #facc15}50%{box-shadow:0 0 45px #facc15}}
.app{max-width:380px;margin:auto;padding:16px;border-radius:26px;background:radial-gradient(circle at 50% 0,#164e63 0,#06111f 48%,#020617 100%);border:1px solid #22d3ee;box-shadow:0 0 25px #0891b2, inset 0 0 35px #082f49;text-align:center;animation:pulseBg 4s ease-in-out infinite}
.app.shake{animation:shake .35s ease}
.top{display:flex;align-items:center;justify-content:space-between;margin-bottom:12px}
.brand{text-align:left}.mini{font-size:9px;letter-spacing:3px;color:#67e8f9;font-weight:900}
.title{font-size:24px;font-weight:1000;letter-spacing:1px;color:#fff;text-shadow:0 0 12px #22d3ee}
.badge{padding:7px 10px;border-radius:12px;background:#082f49;border:1px solid #22d3ee;color:#67e8f9;font-size:10px;font-weight:900;transition:.2s}
.badge.win{background:#78350f;border-color:#facc15;color:#fde68a;animation:win 1s infinite}
.stats{display:grid;grid-template-columns:repeat(3,1fr);gap:7px;margin-bottom:11px}
.stat{padding:8px 3px;border-radius:12px;background:#071b2a;border:1px solid #155e75;color:#67e8f9;font-size:9px;font-weight:900;letter-spacing:1px}
.stat b{display:block;color:#fff;font-size:19px;margin-top:4px;text-shadow:0 0 8px #22d3ee}
.arena{position:relative;padding:8px;border-radius:16px;background:linear-gradient(135deg,#22d3ee,#7c3aed,#f43f5e,#22d3ee);background-size:300% 300%;box-shadow:0 0 18px #0891b2;animation:pulseBg 6s linear infinite}
.board{position:relative;display:grid;grid-template-columns:repeat(4,1fr);gap:8px;aspect-ratio:1;background:#020617;border-radius:11px;padding:8px}
.slot{background:rgba(8,47,73,.55);border-radius:10px}
.tile{position:absolute;display:flex;align-items:center;justify-content:center;border-radius:10px;font-weight:1000;color:#022c22;transition:top .12s ease,left .12s ease;animation:pop .18s ease}
.tile.merged{animation:merge .18s ease}
.floater{position:absolute;font-size:11px;font-weight:900;color:#fde68a;pointer-events:none;animation:floatUp .7s ease-out forwards;text-shadow:0 0 6px #000;z-index:9;top:-6px}
.status{margin:13px 0 8px;min-height:17px;color:#a5f3fc;font-size:13px;font-weight:900;text-shadow:0 0 8px #0891b2}
.controls{display:grid;grid-template-columns:repeat(3,1fr);gap:7px;max-width:225px;margin:auto}
.key{height:41px;border:1px solid #0e7490;border-radius:12px;background:linear-gradient(145deg,#164e63,#082f49);color:#cffafe;font-size:20px;font-weight:900;box-shadow:0 3px 0 #042f3b}
.key:active{transform:translateY(2px);box-shadow:none;background:#0891b2}
.empty{visibility:hidden}
.actions{display:flex;gap:7px;margin-top:12px}
.action{flex:1;padding:10px;border:0;border-radius:11px;color:#fff;background:#0e7490;font-size:11px;font-weight:900}
.new{background:#db2777}
.hint{margin-top:8px;font-size:9px;color:#475569;letter-spacing:.5px}
</style>
<div id="app" class="app">
 <div class="top"><div class="brand"><div class="mini">NEON ARCADE // 03</div><div class="title">◈ SAAD 2048</div></div><div id="badge" class="badge">READY</div></div>
 <div class="stats">
  <div class="stat">SCORE<b id="score">0</b></div>
  <div class="stat">BEST<b id="best">0</b></div>
  <div class="stat">MOVES<b id="moves">0</b></div>
 </div>
 <div class="arena"><div id="board" class="board"></div></div>
 <div id="status" class="status">Swipe or tap a direction to start</div>
 <div class="controls"><button class="key empty">.</button><button id="up" class="key">▲</button><button class="key empty">.</button><button id="left" class="key">◀</button><button id="down" class="key">▼</button><button id="right" class="key">▶</button></div>
 <div class="actions"><button id="new" class="action new">NEW GAME</button></div>
 <div class="hint">Merge matching tiles to reach 2048 🏆</div>
</div>
<script>
(function(){
var SIZE=4,board=document.getElementById('board'),app=document.getElementById('app');
var cells,tiles,score=0,best=0,moves=0,won=false,dead=false,cellPx=0,gapPx=8;
var COLORS={2:'#a7f3d0',4:'#67e8f9',8:'#38bdf8',16:'#818cf8',32:'#a78bfa',64:'#e879f9',128:'#f472b6',256:'#fb7185',512:'#fbbf24',1024:'#f59e0b',2048:'#facc15'};
var audioCtx=null;
function beep(freq,dur,type){try{
 if(!audioCtx)audioCtx=new (window.AudioContext||window.webkitAudioContext)();
 var o=audioCtx.createOscillator(),g=audioCtx.createGain();
 o.type=type||'square';o.frequency.value=freq;o.connect(g);g.connect(audioCtx.destination);
 g.gain.setValueAtTime(.06,audioCtx.currentTime);g.gain.exponentialRampToValueAtTime(.001,audioCtx.currentTime+dur);
 o.start();o.stop(audioCtx.currentTime+dur);
}catch(e){}}
function status(t){document.getElementById('status').textContent=t}
function buildSlots(){
 board.innerHTML='';
 for(var i=0;i<SIZE*SIZE;i++){var s=document.createElement('div');s.className='slot';board.appendChild(s)}
 cellPx=(board.clientWidth-gapPx*(SIZE+1))/SIZE;
}
function setup(){
 cells=[];for(var r=0;r<SIZE;r++){cells.push([0,0,0,0])}
 tiles=[];score=0;moves=0;won=false;dead=false;
 app.className='app';
 document.getElementById('badge').className='badge';document.getElementById('badge').textContent='READY';
 status('Swipe or tap a direction to start');
 buildSlots();
 spawn();spawn();
 render(true);
}
function emptyCells(){
 var l=[];for(var r=0;r<SIZE;r++)for(var c=0;c<SIZE;c++)if(cells[r][c]===0)l.push({r:r,c:c});
 return l;
}
function spawn(){
 var l=emptyCells();if(!l.length)return;
 var p=l[Math.floor(Math.random()*l.length)];
 var v=Math.random()<.9?2:4;
 cells[p.r][p.c]=v;
 tiles.push({r:p.r,c:p.c,v:v,id:Math.random().toString(36).slice(2),merged:true});
}
function tilePos(r,c){return {top:gapPx+r*(cellPx+gapPx),left:gapPx+c*(cellPx+gapPx)}}
function render(fresh){
 var existing=board.querySelectorAll('.tile');
 existing.forEach(function(e){e.remove()});
 for(var r=0;r<SIZE;r++)for(var c=0;c<SIZE;c++){
  var v=cells[r][c];if(!v)continue;
  var d=document.createElement('div');d.className='tile'+(fresh?'':'');
  var pos=tilePos(r,c);
  d.style.width=cellPx+'px';d.style.height=cellPx+'px';
  d.style.top=pos.top+'px';d.style.left=pos.left+'px';
  d.style.background=COLORS[v]||'#f43f5e';
  d.style.fontSize=(v>512?15:v>64?18:20)+'px';
  d.textContent=v;
  board.appendChild(d);
 }
 document.getElementById('score').textContent=score;
 document.getElementById('best').textContent=best;
 document.getElementById('moves').textContent=moves;
}
function floatText(r,c,txt){
 var pos=tilePos(r,c);
 var f=document.createElement('div');f.className='floater';f.textContent=txt;
 f.style.top=pos.top+'px';f.style.left=(pos.left+cellPx/2-10)+'px';
 board.appendChild(f);
 setTimeout(function(){f.remove()},700);
}
function slideLine(line){
 var vals=line.filter(function(v){return v!==0});
 var gained=0,merged=[];
 for(var i=0;i<vals.length-1;i++){
  if(vals[i]===vals[i+1]){vals[i]*=2;gained+=vals[i];merged.push(vals[i]);vals.splice(i+1,1)}
 }
 while(vals.length<SIZE)vals.push(0);
 return {vals:vals,gained:gained,merged:merged};
}
function getLine(dir,i){
 var line=[];
 for(var k=0;k<SIZE;k++){
  if(dir==='left'||dir==='right')line.push(cells[i][k]);
  else line.push(cells[k][i]);
 }
 if(dir==='right'||dir==='down')line.reverse();
 return line;
}
function setLine(dir,i,vals){
 if(dir==='right'||dir==='down')vals=vals.slice().reverse();
 for(var k=0;k<SIZE;k++){
  if(dir==='left'||dir==='right')cells[i][k]=vals[k];
  else cells[k][i]=vals[k];
 }
}
function move(dir){
 if(dead)return;
 var changed=false,totalGain=0,anyMerge=[];
 for(var i=0;i<SIZE;i++){
  var before=getLine(dir,i).slice();
  var res=slideLine(before);
  if(JSON.stringify(res.vals)!==JSON.stringify(before))changed=true;
  totalGain+=res.gained;
  anyMerge=anyMerge.concat(res.merged);
  setLine(dir,i,res.vals);
 }
 if(!changed)return;
 moves++;score+=totalGain;if(score>best)best=score;
 if(totalGain>0){beep(440+Math.min(totalGain,800),.1,'triangle');status('+'+totalGain+' points!')}
 else{status('Sliding...');beep(220,.05,'sine')}
 spawn();render(false);
 if(anyMerge.some(function(v){return v>=2048})&&!won){
  won=true;document.getElementById('badge').className='badge win';document.getElementById('badge').textContent='2048!';
  status('YOU REACHED 2048! Keep going for more');beep(990,.25,'triangle');
 }
 checkGameOver();
}
function checkGameOver(){
 if(emptyCells().length)return;
 for(var r=0;r<SIZE;r++)for(var c=0;c<SIZE;c++){
  var v=cells[r][c];
  if(c<SIZE-1&&cells[r][c+1]===v)return;
  if(r<SIZE-1&&cells[r+1][c]===v)return;
 }
 dead=true;app.className='app shake';
 document.getElementById('badge').textContent='GAME OVER';
 status('GAME OVER — score '+score+' — press NEW GAME');
 beep(140,.3,'sawtooth');
}
function key(e){
 var k=e.key.toLowerCase();
 if(k==='arrowup'||k==='w')move('up');
 else if(k==='arrowdown'||k==='s')move('down');
 else if(k==='arrowleft'||k==='a')move('left');
 else if(k==='arrowright'||k==='d')move('right');
}
document.getElementById('up').onclick=function(){move('up')};
document.getElementById('down').onclick=function(){move('down')};
document.getElementById('left').onclick=function(){move('left')};
document.getElementById('right').onclick=function(){move('right')};
document.getElementById('new').onclick=setup;
document.addEventListener('keydown',key);
var tsx=0,tsy=0;
board.addEventListener('touchstart',function(e){var t=e.touches[0];tsx=t.clientX;tsy=t.clientY},{passive:true});
board.addEventListener('touchend',function(e){
 var t=e.changedTouches[0],dx=t.clientX-tsx,dy=t.clientY-tsy;
 if(Math.max(Math.abs(dx),Math.abs(dy))<20)return;
 if(Math.abs(dx)>Math.abs(dy))move(dx>0?'right':'left');
 else move(dy>0?'down':'up');
},{passive:true});
window.addEventListener('resize',function(){cellPx=(board.clientWidth-gapPx*(SIZE+1))/SIZE;render(false)});
setup();
})();
</script>`

const handler = async (m, { conn }) => {
  try {
    const data = Buffer.from(JSON.stringify({
      response_id: `saad-neon-2048-${Date.now()}`,
      sections: [{ view_model: { primitive: { __typename: 'GenAIaeacdsnwHtmlPrimitive', payload: gameHtml, trusted_sources: [] }, __typename: 'GenAISingleLayoutViewModel' } }]
    })).toString('base64')

    await conn.relayMessage(m.chat, {
      messageContextInfo: { deviceListMetadata: {}, deviceListMetadataVersion: 2 },
      botForwardedMessage: { message: { richResponseMessage: {
        messageType: 1,
        submessages: [{ messageType: 2, messageText: '◈ SAAD 2048 — NEON ARCADE' }],
        unifiedResponse: { data },
        contextInfo: { stanzaId: m.key?.id, participant: m.key?.participant || m.key?.remoteJid, quotedMessage: m.message || {}, forwardingScore: 1, isForwarded: true }
      } } }
    }, { messageId: `saad-neon-2048-${Date.now()}` })
  } catch (error) {
    console.error('[SAAD NEON 2048 ERROR]', error)
    await m.reply(`2048 error: ${error.message}`)
  }
}

handler.command = ['2048', 'ٍتربيع']
handler.help = ['2048']
handler.tags = ['games']

export default handler
