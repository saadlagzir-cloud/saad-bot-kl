// futurerun.js
// ᴍᴏᴅᴇ ʙʏ : https://t.me/YatoCoding
// 𝐒𝐀𝐀𝐃 𝐁𝐎𝐓 Neon Runner — original cyber-drone runner, laser turret hazard, mech boss fight, shield power-up
// Sent via the standard relayMessage rich-HTML flow (no verification metadata / no forged signatures)
// ESM Plugin for 𝐒𝐀𝐀𝐃 𝐁𝐎𝐓

const html = `<style>
*{box-sizing:border-box;margin:0;padding:0;font-family:'Segoe UI',Arial,sans-serif;-webkit-tap-highlight-color:transparent;user-select:none;-webkit-user-select:none}
html,body{width:100%;direction:rtl}
body{background:linear-gradient(165deg,#050817,#03040d 60%,#020309);padding:8px;color:#eaf2ff;overflow-y:auto}
#app{max-width:420px;margin:0 auto}
.hdr{display:flex;justify-content:space-between;align-items:center;padding:2px 2px 7px;gap:8px}
.tt{font:900 17px 'Arial Black';color:#00ffa3;text-shadow:0 0 12px #00ffa388;letter-spacing:1px}
.tt small{display:block;font:700 7.5px Arial;letter-spacing:1px;color:#7a8fc8;text-shadow:none}
.hrs{display:flex;gap:6px;align-items:center}
.hr{background:rgba(0,0,0,.42);border:1px solid rgba(0,255,163,.3);border-radius:9px;padding:3px 9px;text-align:center;min-width:52px}
.hr i{display:block;font:700 7.5px Arial;font-style:normal;letter-spacing:1px;color:#7a8fc8}
.hr b{font:900 13px 'Arial Black';color:#ffd75e;font-variant-numeric:tabular-nums}
.mbtn{width:34px;height:34px;border:2px solid rgba(0,255,163,.3);border-radius:9px;background:rgba(0,0,0,.42);color:#fff;font-size:15px;cursor:pointer;touch-action:none}
.mbtn:active{filter:brightness(1.6)}
.gw{position:relative;border:2px solid rgba(0,255,163,.3);border-radius:14px;overflow:hidden;background:#000;box-shadow:0 0 22px rgba(0,255,163,.18);direction:ltr}
canvas{width:100%;display:block;touch-action:none}
.pads{display:grid;grid-template-columns:1fr 1.3fr;gap:10px;margin-top:8px}
.pd{height:52px;border:2px solid rgba(255,255,255,.18);border-radius:14px;font:900 14px 'Arial Black';color:#fff;cursor:pointer;touch-action:none;box-shadow:0 4px 0 rgba(0,0,0,.5)}
.pd:active{transform:translateY(3px);box-shadow:none;filter:brightness(1.5)}
#boostB{background:linear-gradient(#ffd75e,#e09406 60%,#7a5205);color:#3a2805}
#jumpB{background:linear-gradient(#00ffa3,#00a86b 60%,#06331f)}
.hint{text-align:center;font:600 9.5px Arial;color:#7a8fc8;margin-top:6px}
</style>
<div id="app">
<div class="hdr"><div class="tt">🛰️ نيون رنر<small>𝐒𝐀𝐀𝐃 𝐁𝐎𝐓 · FUTURE RUN</small></div><div class="hrs"><div class="hr"><i>الطاقة</i><b id="rg">0</b></div><div class="hr"><i>النقاط</i><b id="sc">0</b></div><div class="hr"><i>الأفضل</i><b id="bs">0</b></div><button class="mbtn" id="muteB">🔊</button></div></div>
<div class="gw"><canvas id="cv" width="404" height="300"></canvas></div>
<div class="pads"><button class="pd" id="boostB">⚡ تسارع (Boost)</button><button class="pd" id="jumpB">⤒ قفز (Jump)</button></div>
<div class="hint">اقفز عند وميض خط الليزر الأحمر! · الترس الأزرق = درع حماية لضربة واحدة · كل 50 وحدة طاقة = مواجهة الروبوت الحارس 🤖</div>
</div>
<script>
window.onerror=function(m,s,l){var e=document.getElementById('hint');if(e){e.textContent='⚠ '+m+' @'+l;e.style.color='#ff7a8a'}};
(function(){
var cv=document.getElementById('cv'),x=cv.getContext('2d'),W=404,H=300;
var DPR=2;cv.width=W*DPR;cv.height=H*DPR;
var rgEl=document.getElementById('rg'),scEl=document.getElementById('sc'),bsEl=document.getElementById('bs');
var BEST=0;try{BEST=parseInt(localStorage.getItem('nrun_best')||'0',10)||0}catch(e){}
bsEl.textContent=BEST;
function saveBest(){try{localStorage.setItem('nrun_best',String(BEST))}catch(e){}}

var AC=null,MUTED=false;
try{MUTED=localStorage.getItem('nrun_mute')==='1'}catch(e){}
function ac(){if(!AC){try{AC=new(window.AudioContext||window.webkitAudioContext)()}catch(e){return null}}if(AC&&AC.state==='suspended'){try{AC.resume()}catch(e){}}return AC}
function tone(f,d,t,v,at,sl){var a=AC;if(!a||MUTED)return;try{var n=a.currentTime+(at||0),o=a.createOscillator(),g=a.createGain();o.type=t||'square';o.frequency.setValueAtTime(f,n);if(sl)o.frequency.exponentialRampToValueAtTime(sl,n+d);g.gain.setValueAtTime(v||.1,n);g.gain.exponentialRampToValueAtTime(.0001,n+d);o.connect(g);g.connect(a.destination);o.start(n);o.stop(n+d+.03)}catch(e){}}
function noiz(d,v,at,fc){var a=AC;if(!a||MUTED)return;try{var n=a.currentTime+(at||0),len=Math.floor(a.sampleRate*d),b=a.createBuffer(1,len,a.sampleRate),c=b.getChannelData(0),i;for(i=0;i<len;i++)c[i]=Math.random()*2-1;var s=a.createBufferSource(),g=a.createGain(),f=a.createBiquadFilter();s.buffer=b;f.type='lowpass';f.frequency.value=fc||1200;g.gain.setValueAtTime(v,n);g.gain.exponentialRampToValueAtTime(.0001,n+d);s.connect(f);f.connect(g);g.connect(a.destination);s.start(n);s.stop(n+d+.03)}catch(e){}}

function sJump(){tone(320,.12,'sine',.13,0,900);tone(180,.06,'square',.05)}
function sOrb(){tone(1100,.045,'triangle',.12);tone(1500,.16,'sine',.14,.04)}
function sSpring(){tone(760,.05,'square',.12,0,1300);tone(300,.3,'sine',.2,.05,1600)}
function sBoost(){noiz(.35,.22,0,700);tone(160,.4,'sawtooth',.12,0,720)}
function sPop(){noiz(.16,.28,0,500);tone(420,.1,'square',.1,0,50)}
function sHurt(){tone(600,.1,'sawtooth',.14,0,150);noiz(.22,.14,.04,800)}
function sShield(){tone(700,.08,'sine',.14,0,1400);tone(900,.14,'sine',.1,.05)}
function sDie(){[523,392,330,262,196,131].forEach(function(f,i){tone(f,.2,'triangle',.13,i*.14)});noiz(.5,.2,.84,300)}
function sMile(){[659,784,1047,1319].forEach(function(f,i){tone(f,.1,'square',.1,i*.07)})}
function sReady(){tone(1319,.07,'sine',.12);tone(1760,.12,'sine',.1,.06)}
function sBest(at){at=at||0;[523,659,784,1047,784,1047,1319,1568].forEach(function(f,i){tone(f,.13,'square',.11,at+i*.09)})}
function sAlarm(){tone(988,.08,'square',.1);tone(740,.08,'square',.1,.11)}
function sTick(){tone(1080,.05,'square',.09)}
function sTickF(){tone(1500,.045,'square',.11)}
function sLaser(){noiz(.3,.3,0,2600);tone(1400,.3,'sawtooth',.16,0,180)}
function sBossHit(){tone(180,.16,'square',.2,0,60);noiz(.2,.25,0,1500)}
function sBossDie(){noiz(.7,.32,0,900);[300,220,150,90,60].forEach(function(f,i){tone(f,.3,'sawtooth',.16,i*.12,f*.4)})}

var hum=null;
function humOn(){var a=ac();if(!a||MUTED||hum)return;try{
var o=a.createOscillator(),g=a.createGain(),f=a.createBiquadFilter();
o.type='sawtooth';o.frequency.value=55;f.type='lowpass';f.frequency.value=300;
g.gain.value=0;g.gain.setTargetAtTime(.09,a.currentTime,.08);
o.connect(f);f.connect(g);g.connect(a.destination);o.start();hum={o:o,g:g}}catch(e){}}
function humOff(){if(!hum)return;try{var a=AC,t=a.currentTime;hum.g.gain.setTargetAtTime(0,t,.06);hum.o.stop(t+.25)}catch(e){}hum=null}

var state='ready',score=0,rings=0,best=BEST,boost=0,boostOn=false,boostT=0,
camX=0,speed=6.2,milestone=1,shake=0,flash=0,wflash=0,iframe=0,frame=0,
CY=200,CX=120,vy=0,grounded=true,rot=0,overT=0,pinged=false,
shielded=false,canDoubleJump=false,usedDoubleJump=false,bossesDefeated=0,
wob={p:0,v:0},bestNew=false,banner=null,
ents=[],parts=[],pops=[],dusts=[],lostOrbs=[],
laser=null,laserCd=520,boss=null,bossWarnT=0,bossNext=50;

function gy(wx){return 242-(Math.sin(wx*0.0045)*13+Math.sin(wx*0.012)*5)}

function reset(){
score=0;rings=0;boost=0;boostOn=false;boostT=0;speed=6.2;milestone=1;
camX=0;CY=gy(120)-16;vy=0;grounded=true;rot=0;iframe=0;shielded=false;usedDoubleJump=false;bossesDefeated=0;
wob.p=0;wob.v=0;
ents=[];parts=[];pops=[];dusts=[];lostOrbs=[];
banner=null;bestNew=false;pinged=false;humOff();
laser=null;boss=null;bossWarnT=0;bossNext=50;laserCd=520;
rgEl.textContent='0';scEl.textContent='0';
nextOrb=200;nextFoe=600;nextStuff=900;
}
var nextOrb=200,nextFoe=600,nextStuff=900;

function jump(){
ac();
if(state==='ready'){state='play';reset();return}
if(state==='dead'||state==='win'){if(performance.now()-overT>800){state='play';reset()}return}
if(grounded){vy=-13.2;grounded=false;wob.v=-.35;sJump()}
else if(canDoubleJump&&!usedDoubleJump){vy=-11;usedDoubleJump=true;sJump();burst(CX,CY,10,'#00ffa3')}
}
function doBoost(){
ac();
if(state!=='play')return;
if(!boostOn&&boost>=25){boostOn=true;boostT=0;wflash=1;sBoost();humOn()}
}
document.getElementById('jumpB').addEventListener('pointerdown',function(e){e.preventDefault();jump()});
document.getElementById('boostB').addEventListener('pointerdown',function(e){e.preventDefault();doBoost()});
document.addEventListener('pointerdown',function(e){if(e.target.closest('.pads,.mbtn'))return;if(e.clientX<innerWidth/2)doBoost();else jump()});
document.addEventListener('keydown',function(e){if((e.code==='Space'||e.code==='ArrowUp')&&!e.repeat){e.preventDefault();jump()}if(e.code==='KeyB'&&!e.repeat)doBoost()});

var mb=document.getElementById('muteB');
mb.addEventListener('pointerdown',function(e){
e.preventDefault();e.stopPropagation();
MUTED=!MUTED;mb.textContent=MUTED?'🔇':'🔊';
try{localStorage.setItem('nrun_mute',MUTED?'1':'0')}catch(e2){}
if(MUTED)humOff();else{ac();if(state==='play'&&boostOn)humOn()}
});
if(MUTED)mb.textContent='🔇';

function spawn(){
var wx=camX+W+40;
while(nextOrb<wx){
var arc=3+Math.floor(Math.random()*4),bx=nextOrb;
for(var k=0;k<arc;k++)ents.push({t:'orb',x:bx+k*34,y:-30-Math.sin(k/arc*Math.PI)*34,got:false,ph:Math.random()*6});
nextOrb+=140+Math.random()*220;
}
if(!boss&&bossWarnT<=0&&nextFoe<wx){
ents.push({t:Math.random()<.55?'drone':'spike',x:nextFoe,hp:1,ph:Math.random()*6,v:1+Math.random()});
nextFoe+=420+Math.random()*420;
}
if(!boss&&bossWarnT<=0&&nextStuff<wx){
var r=Math.random();
ents.push({t:r<.35?'spring':r<.65?'pad':r<.85?'shield':'orbline',x:nextStuff,ph:0});
nextStuff+=520+Math.random()*500;
}
ents=ents.filter(function(e2){return e2.x>camX-80});
}

function burst(px,py,n,c){for(var i=0;i<n;i++)parts.push({x:camX+px,y:py,vx:(Math.random()-.5)*7,vy:-Math.random()*5,life:1,c:c,s:2+Math.random()*2.5})}
function dustF(n){for(var i=0;i<n;i++)dusts.push({x:camX+CX+(Math.random()-.5)*16,y:gy(camX+CX)-2,vx:-1-Math.random()*2,vy:-Math.random()*.6,r:2+Math.random()*3,t:1})}
function popup(sx,y,txt,c){pops.push({sx:sx,y:y,t:1,txt:txt,c:c})}
function scatterOrbs(){
var n=Math.min(14,Math.max(1,Math.floor(rings*.1)));
for(var i=0;i<n;i++)lostOrbs.push({x:camX+CX,y:CY-10,vx:(Math.random()-.5)*7,vy:-4-Math.random()*5,life:2.6,ph:Math.random()*6});
rings-=n;rgEl.textContent=rings;
return n;
}

function die(){
state='dead';overT=performance.now();humOff();
sDie();shake=14;flash=1;wob.v=2.4;
laser=null;boss=null;bossWarnT=0;
burst(CX,CY,40,'#00ffa3');
if(score>best){best=score;bsEl.textContent=best;saveBest();bestNew=true;sBest(.9)}
}
function winGame(){
state='win';overT=performance.now();humOff();
laser=null;boss=null;bossWarnT=0;
sBest(0);
burst(CX,CY-10,60,'#ffd75e');burst(CX,CY-10,40,'#00ffa3');
if(score>best){best=score;bsEl.textContent=best;saveBest();bestNew=true}
}
function hurt(laserHit){
if(iframe>0)return;
if(shielded){shielded=false;iframe=60;shake=6;popup(CX,CY-26,'الدرع امتص الضربة!','#00ffa3');sShield();return}
if(!laserHit&&boostOn)return;
if(rings>0){var n=scatterOrbs();iframe=110;sHurt();shake=10;flash=.6;wob.v=1.1;popup(CX,CY-26,'-'+n,'#ff5c7a')}
else die();
}

function updLaser(){
if(!laser)return;
laser.t++;
if(laser.ph===0){
laser.ex+=(W-34-laser.ex)*.14;
laser.y+=(CY-laser.y)*.2;
if(laser.t>=22){laser.ph=1;laser.t=0}
}else if(laser.ph===1){
if(laser.fromBoss)laser.ex=boss?boss.x-28:laser.ex;
laser.y+=(CY-laser.y)*.3;
var fast=laser.t>=34;
if(!fast){if(laser.t%10===0)sTick()}else{if(laser.t%4===0)sTickF()}
if(laser.t>=50){laser.ph=2;laser.t=0;laser.lockY=laser.y;sLaser();shake=Math.max(shake,4)}
}else if(laser.ph===2){
shake=Math.max(shake,2.2);
if(frame%2===0)parts.push({x:camX+Math.random()*W,y:laser.lockY+(Math.random()-.5)*9,vx:(Math.random()-.5)*2,vy:(Math.random()-.5)*2.5,life:.4,c:Math.random()<.5?'#fff':'#ff9a8a',s:1.8});
if(iframe<=0&&Math.abs(CY-laser.lockY)<17)hurt(true);
if(laser.t>=16){laser.ph=3;laser.t=0}
}else{
if(laser.fromBoss){if(laser.t>=14)laser=null}
else{laser.ex+=7;if(laser.t>=22||laser.ex>W+70)laser=null}
}
}

function spawnBoss(){boss={x:W+70,y:70,hp:3,t:0,mode:'enter',shots:3,gap:12,flash:0}}
function bossHit(){
if(!boss||boss.mode==='die')return;
boss.hp--;boss.flash=12;shake=8;
burst(boss.x,boss.y,20,'#ffd75e');burst(boss.x,boss.y,14,'#00ffa3');
sBossHit();popup(boss.x,boss.y-34,'ضربة!','#ffd75e');
if(boss.hp<=0){boss.mode='die';boss.t=0;sBossDie()}
else{boss.mode='return';boss.t=0}
}
function updBoss(){
if(!boss)return;
boss.t++;
if(boss.flash>0)boss.flash--;
if(boss.mode==='enter'){boss.x+=(W-70-boss.x)*.07;boss.y=70+Math.sin(frame*.05)*6;if(boss.t>40){boss.mode='hover';boss.t=0}}
else if(boss.mode==='hover'){boss.x+=(W-70-boss.x)*.05;boss.y=70+Math.sin(frame*.05)*8;if(boss.t>50){boss.mode='laser';boss.t=0;boss.shots=3;boss.gap=10}}
else if(boss.mode==='laser'){
var ty=(laser?laser.y:CY)-20;boss.y+=(ty-boss.y)*.12;
if(!laser){
if(boss.gap>0)boss.gap--;
else if(boss.shots>0){laser={t:0,ph:1,y:CY,lockY:0,ex:boss.x-28,fromBoss:true};boss.shots--;boss.gap=58}
else{boss.mode='hover2';boss.t=0}
}}
else if(boss.mode==='hover2'){boss.y+=(78-boss.y)*.08;if(boss.t>34){boss.mode='swoop';boss.t=0}}
else if(boss.mode==='swoop'){
var gY=gy(camX+CX)-40;
if(boss.t<22){boss.y+=(gY-boss.y)*.16;boss.x+=(W-52-boss.x)*.1}
else{boss.x-=7.6;boss.y=gY+Math.sin(frame*.3)*2}
var dx=Math.abs(boss.x-CX),dy=Math.abs(boss.y-CY);
if(dx<42&&dy<36){
if(boostOn)bossHit();
else if(!grounded&&vy>0.5&&CY<boss.y-6){bossHit();vy=-12}
else hurt(true);
}
if(boss.x<-80){boss.mode='return';boss.t=0}
}
else if(boss.mode==='return'){boss.x+=(W-70-boss.x)*.08;boss.y+=(70-boss.y)*.09;if(boss.t>26){boss.mode='hover';boss.t=0}}
else if(boss.mode==='die'){
boss.x+=Math.sin(frame*.8)*1.5;boss.y+=Math.sin(frame*.5)*1;
if(boss.t%6===0){burst(boss.x+(Math.random()-.5)*44,boss.y+(Math.random()-.5)*22,12,Math.random()<.5?'#ffd75e':'#00ffa3');noiz(.12,.12,0,1200)}
if(boss.t>=64){
burst(boss.x,boss.y,50,'#ffd75e');burst(boss.x,boss.y,30,'#00ffa3');
rings+=25;rgEl.textContent=rings;score+=500;
popup(CX,CY-40,'+25 طاقة!','#ffd75e');
bossesDefeated++;
if(bossesDefeated>=3){winGame();return}
banner={t:0,txt:'تم تدمير الروبوت الحارس! ('+bossesDefeated+'/3) +500'};
sBest(.3);
canDoubleJump=true;usedDoubleJump=false;
boss=null;bossNext=rings+60;laserCd=Math.max(laserCd,300);
}
}
}

function update(){
frame++;
shake=Math.max(0,shake-.5);flash=Math.max(0,flash-.035);wflash=Math.max(0,wflash-.06);
wob.v+=-wob.p*.3-wob.v*.12;wob.p+=wob.v;
if(iframe>0)iframe--;
if(banner){banner.t+=.016;if(banner.t>1)banner=null}
for(var i=parts.length-1;i>=0;i--){var q=parts[i];q.x+=q.vx;q.y+=q.vy;q.vy+=.22;if((q.life-=.03)<=0)parts.splice(i,1)}
for(i=dusts.length-1;i>=0;i--){var du=dusts[i];du.x+=du.vx;du.y+=du.vy;du.r+=.32;if((du.t-=.05)<=0)dusts.splice(i,1)}
for(i=pops.length-1;i>=0;i--){if((pops[i].t-=.045)<=0)pops.splice(i,1)}
if(state!=='play')return;
var sp=speed+(boostOn?4.5:0);
camX+=sp;
score+=Math.round(sp*.12);
if(frame%6===0)scEl.textContent=score;
if(boostOn){boost-=1.4;boostT++;if(boost<=0||boostT>110){boostOn=false;humOff()}}
if(boost>=25&&!pinged){pinged=true;sReady()}
if(boost<20)pinged=false;
if(score>=milestone*500){milestone++;speed=Math.min(9.2,speed+.5);banner={t:0,txt:'زيادة السرعة!'};sMile()}

if(!laser&&!boss&&bossWarnT<=0&&score>700){
laserCd--;
if(laserCd<=0){
laser={t:0,ph:0,y:CY,lockY:0,ex:W+60,fromBoss:false};
sAlarm();popup(W-72,150,'⚠ انتبه لليزر!','#ff5c7a');
laserCd=470+Math.random()*260;
}}
updLaser();

if(!boss&&bossWarnT<=0&&rings>=bossNext){bossWarnT=150}
if(bossWarnT>0){
bossWarnT--;
if(frame%26===0){var kk=Math.floor(bossWarnT/26)%2;tone(kk?460:690,.2,'sawtooth',.15);tone(kk?690:460,.2,'sawtooth',.1,.21)}
if(bossWarnT===0){spawnBoss();tone(150,.5,'sawtooth',.18,0,60)}
}
updBoss();

var wasG=grounded,g=gy(camX+CX);
if(!grounded){vy+=.8;CY+=vy;if(CY>=g-16){CY=g-16;vy=0;grounded=true;usedDoubleJump=false}}
else{CY=g-16}
if(!wasG&&grounded){dustF(8);wob.v=.5}
rot+=(grounded?sp*.045:.42);
if(grounded&&!boostOn)rot=0;

spawn();
for(var j=ents.length-1;j>=0;j--){
var e2=ents[j],sx=e2.x-camX;
if(e2.t==='orb'&&!e2.got){
e2.ph+=.15;
var ey=gy(e2.x)+e2.y,dx=sx-CX,dy=ey-CY;
if(dx*dx+dy*dy<24*24){e2.got=true;rings++;rgEl.textContent=rings;score+=10;boost=Math.min(100,boost+7);sOrb();burst(sx,ey,5,'#00ffa3');popup(sx,ey-8,'+10','#00ffa3')}
}else if(e2.t==='drone'){
e2.x-=e2.v;
var fy=gy(e2.x),fsx=e2.x-camX;
var hitX=Math.abs(fsx-CX)<22,hitY=Math.abs((CY+10)-(fy-10))<20;
if(hitX&&hitY){
if(boostOn||(!grounded&&vy>1&&CY<fy-18)){
ents.splice(j,1);score+=100;sPop();burst(fsx,fy-12,16,'#ff8a8a');popup(fsx,fy-24,'+100','#ff8a8a');if(!boostOn)vy=-9;
}else hurt();
}
}else if(e2.t==='spike'){
var ssx=e2.x-camX,sy2=gy(e2.x);
if(Math.abs(ssx-CX)<14&&CY+14>sy2-16&&CY<sy2)hurt();
}else if(e2.t==='spring'){
var psx=e2.x-camX,py2=gy(e2.x);
if(Math.abs(psx-CX)<16&&CY+14>py2-20&&CY<py2+6){vy=-19;grounded=false;wob.v=-.6;usedDoubleJump=false;sSpring();e2.ph=1;burst(psx,py2-10,7,'#ff5c7a');popup(psx,py2-30,'قفزة عظمى!','#ff5c7a')}
}else if(e2.t==='pad'){
var px2=e2.x-camX;
if(Math.abs(px2-CX)<16&&!e2.used){e2.used=true;boost=Math.min(100,boost+35);boostOn=true;boostT=0;wflash=1;sBoost();humOn();popup(px2,gy(e2.x)-30,'تسارع خارق!','#ffd75e')}
}else if(e2.t==='shield'){
var shx=e2.x-camX;
if(Math.abs(shx-CX)<16&&!e2.used){e2.used=true;shielded=true;sShield();popup(shx,gy(e2.x)-30,'درع مفعّل!','#00ffa3')}
}else if(e2.t==='orbline'){
for(var k=0;k<5;k++){var rx=e2.x+k*36;ents.push({t:'orb',x:rx,y:-24,got:false,ph:Math.random()*6})}
ents.splice(j,1);continue;
}
}

for(i=lostOrbs.length-1;i>=0;i--){var r2=lostOrbs[i];
r2.x+=r2.vx;r2.vx*=.99;r2.vy+=.34;r2.y+=r2.vy;r2.life-=.016;r2.ph+=.2;
var g2=gy(r2.x);
if(r2.y>g2-8){r2.y=g2-8;r2.vy*=-.5}
var rdx=(r2.x-camX)-CX,rdy=r2.y-CY;
if(r2.life<2.3&&rdx*rdx+rdy*rdy<22*22){r2.life=0;rings++;rgEl.textContent=rings;sOrb();burst(CX,CY,5,'#00ffa3')}
if(r2.life<=0)lostOrbs.splice(i,1);
}
if(CY>H+60)die();
}

function ell(px,py,rx,ry){x.beginPath();x.ellipse(px,py,rx,ry,0,0,7);x.fill()}
function rr(px,py,w2,h2,r2){x.beginPath();x.moveTo(px+r2,py);x.lineTo(px+w2-r2,py);x.quadraticCurveTo(px+w2,py,px+w2,py+r2);x.lineTo(px+w2,py+h2-r2);x.quadraticCurveTo(px+w2,py+h2,px+w2-r2,py+h2);x.lineTo(px+r2,py+h2);x.quadraticCurveTo(px,py+h2,px,py+h2-r2);x.lineTo(px,py+r2);x.quadraticCurveTo(px,py,px+r2,py);x.closePath()}

function drawChar(){
if(iframe>0&&Math.floor(frame/4)%2===0)return;
var flying=!grounded||boostOn;
x.save();
x.translate(CX,CY+(!flying&&state==='play'?Math.abs(Math.sin(frame*.4))*3.4:0)-wob.p*4);
x.rotate(flying?rot*.6:0);
var core=x.createRadialGradient(-3,-4,2,0,0,13);
core.addColorStop(0,'#d8ffef');core.addColorStop(.55,'#00e6a0');core.addColorStop(1,'#086b45');
x.shadowColor='#00ffa3';x.shadowBlur=flying?18:10;
x.fillStyle=core;x.beginPath();x.arc(0,0,13,0,7);x.fill();
x.shadowBlur=0;
x.strokeStyle='rgba(255,255,255,.7)';x.lineWidth=2;
x.beginPath();x.arc(0,0,9,rot*1.4,rot*1.4+1.3);x.stroke();
x.beginPath();x.arc(0,0,9,rot*1.4+3.14,rot*1.4+4.44);x.stroke();
x.fillStyle='#eafcff';ell(-3,-2,3.2,3.6);ell(4.5,-2,2.8,3.2);
x.fillStyle='#04121c';ell(-3,-1,1.4,1.8);ell(4.5,-1,1.2,1.5);
if(flying){
x.fillStyle=boostOn?'rgba(255,215,94,.8)':'rgba(0,255,163,.6)';
x.beginPath();x.moveTo(-6,8);x.lineTo(0,20+Math.sin(frame*.9)*3);x.lineTo(6,8);x.closePath();x.fill();
}
if(shielded){
x.strokeStyle='rgba(0,255,163,'+(.5+.3*Math.sin(frame*.2))+')';x.lineWidth=2;
x.beginPath();x.arc(0,0,20,0,7);x.stroke();
}
x.restore();
}

function drawTurret(){
if(!laser||laser.fromBoss)return;
var ex=laser.ex,ey=laser.ph<2?laser.y:laser.lockY;
x.save();x.translate(ex,ey);
x.fillStyle='rgba(0,255,163,.6)';ell(-16,4,5+Math.sin(frame*.9)*2,3);
var hg=x.createLinearGradient(0,-14,0,14);hg.addColorStop(0,'#8a92a0');hg.addColorStop(1,'#3a4150');
x.fillStyle=hg;rr(-14,-13,28,26,7);x.fill();
x.strokeStyle='#20242c';x.lineWidth=2;x.stroke();
var lf=laser.ph===2;
x.fillStyle=lf?'#fff':'#ff2a3c';
x.shadowColor='#ff2a3c';x.shadowBlur=lf?12:4+(laser.ph===1?laser.t/50*8:0);
ell(-2,0,6,6);x.shadowBlur=0;
x.fillStyle='#4a505c';x.beginPath();x.moveTo(14,-6);x.lineTo(22,-12);x.lineTo(20,2);x.closePath();x.fill();
x.restore();
}
function drawAim(){
if(!laser||laser.ph!==1)return;
var fast=laser.t>=34;
var blink=fast?(Math.sin(frame*.9)>0):(Math.sin(frame*.28)>0);
var y=laser.y;
x.save();
x.globalAlpha=blink?(fast?.95:.7):.3;
x.strokeStyle='#ff2a3c';x.lineWidth=fast?2.5:1.5;
x.setLineDash([10,8]);x.lineDashOffset=-frame*(fast?2.4:.8);
x.beginPath();x.moveTo(laser.ex-10,y);x.lineTo(6,y);x.stroke();
x.setLineDash([]);
x.globalAlpha=blink?.4:.15;x.lineWidth=6;x.beginPath();x.moveTo(laser.ex-10,y);x.lineTo(6,y);x.stroke();
x.globalAlpha=blink?1:.35;
x.fillStyle='#ff2a3c';x.font='900 15px Arial';x.textAlign='center';
x.fillText('⚠',CX,y-26-(fast?Math.sin(frame*.8)*2:0));
x.textAlign='left';
x.restore();x.globalAlpha=1;
}
function drawBeam(){
if(!laser||laser.ph!==2)return;
var t=laser.t,D=16;
var fade=t<2?t/2:(t>D-3?(D-t)/3:1);
var y=laser.lockY,ex=laser.ex;
x.save();
function beamPath(lw,st,al){
x.globalAlpha=fade*al;
x.strokeStyle=st;x.lineWidth=lw;x.lineCap='round';
x.beginPath();x.moveTo(ex,y);
for(var bx2=ex-6;bx2>-8;bx2-=7){
var off=Math.sin(bx2*.045+frame*1.15)*5.5+Math.sin(bx2*.017-frame*.65)*3;
x.lineTo(bx2,y+off);
}
x.stroke();
}
beamPath(13,'rgba(255,60,40,.35)',1);
beamPath(7,'rgba(255,120,80,.6)',1);
beamPath(3.2,'#ff6a4a',1);
beamPath(1.4,'#fff',1);
x.globalAlpha=fade;
var mg=x.createRadialGradient(ex,y,2,ex,y,16);
mg.addColorStop(0,'#fff');mg.addColorStop(.4,'rgba(255,120,80,.8)');mg.addColorStop(1,'rgba(255,60,40,0)');
x.fillStyle=mg;ell(ex,y,16,16);
x.restore();x.globalAlpha=1;
}
function hazBar(y0){
x.save();x.beginPath();x.rect(0,y0,W,16);x.clip();
x.fillStyle='#180208';x.fillRect(0,y0,W,16);
var off=(frame*3)%24;
for(var hx=-24;hx<W+24;hx+=24){
x.fillStyle=(Math.floor((hx+off)/24)%2)?'#e03040':'#111';
x.save();x.translate(hx+off,y0);x.transform(1,0,-.6,1,0,0);x.fillRect(0,0,12,16);x.restore();
}
x.restore();
}
function drawBoss(){
if(!boss)return;
var bx=boss.x,by=boss.y;
x.save();x.translate(bx,by);
if(boss.mode==='die')x.translate((Math.random()-.5)*4,(Math.random()-.5)*4);
x.fillStyle='rgba(0,255,163,.5)';ell(0,26+Math.sin(frame*.9)*2,9,4);
x.fillStyle='#4a505c';x.beginPath();x.moveTo(-44,-6);x.lineTo(-58,-14);x.lineTo(-52,4);x.closePath();x.fill();
x.beginPath();x.moveTo(44,-6);x.lineTo(58,-14);x.lineTo(52,4);x.closePath();x.fill();
var hg=x.createLinearGradient(0,-26,0,26);hg.addColorStop(0,'#aeb6c4');hg.addColorStop(.5,'#68707e');hg.addColorStop(1,'#3a4150');
x.fillStyle=hg;ell(0,0,46,26);
x.strokeStyle='#20242c';x.lineWidth=2.5;x.beginPath();x.ellipse(0,0,46,26,0,0,7);x.stroke();
var dg=x.createRadialGradient(-8,-14,3,0,-10,18);dg.addColorStop(0,'#d8ffef');dg.addColorStop(.4,'#00c98a');dg.addColorStop(1,'#075a3d');
x.fillStyle=dg;ell(0,-12,20,14);
var eT=Math.atan2(CY-by,CX-bx);
var exx=Math.cos(eT)*3,eyy=Math.sin(eT)*2;
x.fillStyle='#111';ell(-6+exx,-14+eyy,2,2.5);ell(7+exx,-14+eyy,1.8,2.3);
x.fillStyle='#2a2e38';x.fillRect(-10,12,20,10);
var firing=laser&&laser.fromBoss&&laser.ph===2;
var aiming=laser&&laser.fromBoss&&laser.ph===1;
x.fillStyle=firing?'#fff':'#ff2a3c';
if(firing||aiming){x.shadowColor='#ff2a3c';x.shadowBlur=firing?12:6}
ell(0,20,5,4);x.shadowBlur=0;
x.strokeStyle='#666';x.lineWidth=2;x.beginPath();x.moveTo(0,-24);x.lineTo(0,-34);x.stroke();
x.fillStyle=Math.sin(frame*.3)>0?'#00ffa3':'#0a4a5a';ell(0,-36,3,3);
if(boss.flash>0){x.globalAlpha=boss.flash/12*.8;x.fillStyle='#fff';ell(0,0,46,26);x.globalAlpha=1}
x.restore();
}
function drawDanger(){
if(bossWarnT<=0)return;
x.fillStyle='rgba(150,10,20,'+(.14+.1*Math.abs(Math.sin(frame*.25)))+')';x.fillRect(0,0,W,H);
hazBar(0);hazBar(H-18);
x.textAlign='center';
var jx=(Math.random()-.5)*3,jy=(Math.random()-.5)*2;
x.font='900 22px Arial';
x.lineWidth=6;x.strokeStyle='rgba(20,0,5,.85)';x.strokeText('⚠ خـطـر ⚠',W/2+jx,H/2-14+jy);
var tg=x.createLinearGradient(0,H/2-40,0,H/2-8);tg.addColorStop(0,'#ffb0b8');tg.addColorStop(.5,'#ff2a3c');tg.addColorStop(1,'#a01020');
x.fillStyle=tg;x.fillText('⚠ خـطـر ⚠',W/2+jx,H/2-14+jy);
x.font='bold 11px Arial';x.fillStyle='#ffd0d6';x.fillText('الروبوت الحارس يقترب — استعد!',W/2,H/2+8);
x.textAlign='left';
}

function draw(){
x.setTransform(DPR,0,0,DPR,0,0);
if(shake>0)x.translate((Math.random()-.5)*shake,(Math.random()-.5)*shake*.7);

var sky=x.createLinearGradient(0,0,0,240);
if(boostOn){sky.addColorStop(0,'#0a0f2e');sky.addColorStop(.55,'#2a1a4e');sky.addColorStop(1,'#4a1a3a')}
else{sky.addColorStop(0,'#050a26');sky.addColorStop(.55,'#0e2a52');sky.addColorStop(1,'#123a5a')}
x.fillStyle=sky;x.fillRect(0,0,W,H);

for(var st=0;st<40;st++){
var sxp=(st*97+camX*.05)%440,syp=(st*53)%160;
x.fillStyle='rgba(200,255,163,'+(.2+.3*Math.abs(Math.sin(st+frame*.02)))+')';
x.fillRect(W-sxp%W,syp,1.4,1.4);
}

x.fillStyle='#0a1230';
for(var b=0;b<7;b++){
var bxw=((b*140-camX*.2)%700+700)%700-140,bh=40+((b*67)%70);
x.fillRect(bxw,190-bh,50,bh);
x.fillStyle='rgba(0,255,163,.12)';
for(var wy=190-bh+6;wy<186;wy+=10)for(var wx3=bxw+5;wx3<bxw+45;wx3+=10)if((wx3+wy)%20<10)x.fillRect(wx3,wy,4,4);
x.fillStyle='#0a1230';
}

var wg2=x.createLinearGradient(0,192,0,236);wg2.addColorStop(0,'#0e3a5a');wg2.addColorStop(1,'#081f38');
x.fillStyle=wg2;x.fillRect(0,192,W,60);

var dg=x.createLinearGradient(0,230,0,H);dg.addColorStop(0,'#141b3a');dg.addColorStop(1,'#080a1a');
x.fillStyle=dg;x.beginPath();x.moveTo(0,H);
for(var px=0;px<=W;px+=8){x.lineTo(px,gy(px+camX))}
x.lineTo(W,H);x.fill();

x.strokeStyle='rgba(0,255,163,.22)';x.lineWidth=1;
for(var gxp=Math.floor((camX-20)/24)*24;gxp<camX+W+20;gxp+=24){
var gxx=gxp-camX,gyy=gy(gxp);
x.beginPath();x.moveTo(gxx,gyy);x.lineTo(gxx,H);x.stroke();
}
x.beginPath();
for(px=0;px<=W;px+=8){if(px===0)x.moveTo(px,gy(px+camX));else x.lineTo(px,gy(px+camX))}
x.stroke();

ents.forEach(function(e2){
var sx=e2.x-camX;if(sx<-60||sx>464)return;
if(e2.t==='orb'&&!e2.got){
var ey=gy(e2.x)+e2.y+Math.sin(frame*.08+e2.ph)*2;
x.fillStyle='rgba(0,0,0,.12)';ell(sx,gy(e2.x)+3,7,2.5);
x.save();x.translate(sx,ey);x.rotate(frame*.05+e2.ph);
x.strokeStyle='#00e6a0';x.lineWidth=3;
x.beginPath();
for(var hp=0;hp<6;hp++){var ha=hp/6*6.283;var hx2=Math.cos(ha)*9,hy2=Math.sin(ha)*9;if(hp===0)x.moveTo(hx2,hy2);else x.lineTo(hx2,hy2)}
x.closePath();x.stroke();
x.fillStyle='rgba(0,255,163,.35)';x.fill();
x.restore();
}else if(e2.t==='drone'){
var fy=gy(e2.x),bo=Math.sin(frame*.2+e2.ph)*1.5;
x.fillStyle='rgba(0,0,0,.18)';ell(sx,fy+2,13,3.5);
var fg=x.createRadialGradient(sx-3,fy-16+bo,2,sx,fy-12+bo,12);
fg.addColorStop(0,'#ff8a8a');fg.addColorStop(.6,'#d62a2a');fg.addColorStop(1,'#5a0a0a');
x.fillStyle=fg;ell(sx,fy-12+bo,11,9);
x.fillStyle='#111';x.fillRect(sx-10,fy-16+bo,20,5);
var blink2=Math.sin(frame*.25+e2.ph)>0;
x.fillStyle=blink2?'#ff2a3c':'#5a0a0a';x.beginPath();x.arc(sx,fy-13+bo,2.5,0,7);x.fill();
if(blink2){x.shadowColor='#ff2a3c';x.shadowBlur=6;x.beginPath();x.arc(sx,fy-13+bo,2.5,0,7);x.fill();x.shadowBlur=0}
x.fillStyle='#333';x.fillRect(sx-14,fy-13+bo,4,3);x.fillRect(sx+10,fy-13+bo,4,3);
}else if(e2.t==='spike'){
var sy2=gy(e2.x);
x.save();x.beginPath();x.rect(sx-18,sy2-4,36,6);x.clip();
for(var hz=-2;hz<6;hz++){x.fillStyle=hz%2?'#00e6a0':'#111';x.save();x.translate(sx-18+hz*9,sy2-4);x.transform(1,0,-.5,1,0,0);x.fillRect(0,0,7,6);x.restore()}
x.restore();
for(var k2=-1;k2<=1;k2++){
var tx=sx+k2*10,mg2=x.createLinearGradient(0,sy2-17,0,sy2);
mg2.addColorStop(0,'#f2f5fa');mg2.addColorStop(.5,'#c9ccd6');mg2.addColorStop(1,'#8a8e9a');
x.fillStyle=mg2;x.beginPath();x.moveTo(tx-6,sy2);x.lineTo(tx+6,sy2);x.lineTo(tx,sy2-17);x.closePath();x.fill();
}
}else if(e2.t==='spring'){
var sq2=e2.ph>0?Math.max(0,1-e2.ph):1;e2.ph=Math.max(0,e2.ph-.06);
var py2=gy(e2.x);
x.fillStyle='#333';x.fillRect(sx-12,py2-4,24,4);
x.fillStyle='#00a86b';x.fillRect(sx-11,py2-9+sq2*6,22,6);
x.fillStyle='#00ffa3';x.fillRect(sx-14,py2-22+sq2*10,28,6);
if(sq2>0&&sq2<.6){x.fillStyle='rgba(255,255,255,'+(sq2)+')';x.font='900 10px Arial';x.textAlign='center';x.fillText('↑',sx,py2-26);x.textAlign='left'}
}else if(e2.t==='pad'){
var pz=gy(e2.x);
x.fillStyle='#7a5205';x.fillRect(sx-16,pz-2,32,3);
x.fillStyle='#e09406';x.fillRect(sx-15,pz-9,30,7);
if(!e2.used){x.shadowColor='#ffd75e';x.shadowBlur=8;x.fillStyle='rgba(255,215,94,.25)';x.fillRect(sx-15,pz-9,30,7);x.shadowBlur=0}
}else if(e2.t==='shield'){
var shz=gy(e2.x);
if(!e2.used){
x.save();x.translate(sx,shz-14);x.rotate(frame*.04);
x.strokeStyle='#00ffa3';x.lineWidth=2.5;x.shadowColor='#00ffa3';x.shadowBlur=8;
x.beginPath();x.arc(0,0,10,0,7);x.stroke();
x.beginPath();x.arc(0,0,5,0,7);x.stroke();
x.shadowBlur=0;x.restore();
}
}
});

lostOrbs.forEach(function(r2){
var sx=r2.x-camX;
x.save();x.translate(sx,r2.y);x.rotate(r2.ph);
x.strokeStyle=r2.life<1?'rgba(0,255,163,'+(r2.life)+')':'#00e6a0';x.lineWidth=2.5;
x.beginPath();
for(var hp2=0;hp2<6;hp2++){var ha2=hp2/6*6.283;var hx3=Math.cos(ha2)*8,hy3=Math.sin(ha2)*8;if(hp2===0)x.moveTo(hx3,hy3);else x.lineTo(hx3,hy3)}
x.closePath();x.stroke();
x.restore();
});

if(boostOn&&state==='play'){
for(var f4=0;f4<3;f4++){
x.globalAlpha=.35-.1*f4;
x.fillStyle=f4===0?'#ff9a3c':(f4===1?'#ffd75e':'#fff');
x.beginPath();x.ellipse(CX-12-f4*5,CY+2+Math.sin(frame*.9+f4)*2,10-f4*2.5,6-f4*1.5,0,0,7);x.fill();
}
x.globalAlpha=1;
}

drawBoss();

var gch=gy(camX+CX),hh=Math.max(0,(gch-16)-CY);
x.fillStyle='rgba(0,0,0,'+Math.max(0,.28-hh/180)+')';ell(CX,gch+3,Math.max(4,12-hh*.03),3.5);
if(state==='play'||state==='ready'||state==='win')drawChar();

drawTurret();
drawAim();
drawBeam();

parts.forEach(function(p2){x.globalAlpha=Math.max(p2.life,0);x.fillStyle=p2.c;x.fillRect(p2.x-camX,p2.y,p2.s,p2.s)});
x.globalAlpha=1;
dusts.forEach(function(du){x.globalAlpha=du.t*.5;x.fillStyle='#8fd8ff';x.beginPath();x.arc(du.x-camX,du.y,du.r,0,7);x.fill()});
x.globalAlpha=1;

x.restore();

var vg=x.createRadialGradient(W/2,H/2,140,W/2,H/2,290);
vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,boostOn?'rgba(20,0,40,.45)':'rgba(0,10,30,.28)');
x.fillStyle=vg;x.fillRect(0,0,W,H);

if(flash>0){x.fillStyle='rgba(255,80,80,'+(flash*.3)+')';x.fillRect(0,0,W,H)}
if(wflash>0){x.fillStyle='rgba(255,255,255,'+(wflash*.25)+')';x.fillRect(0,0,W,H)}
if(laser&&laser.ph===2){x.fillStyle='rgba(255,60,40,'+(.06+.04*Math.sin(frame*1.2))+')';x.fillRect(0,0,W,H)}

drawDanger();

var bx=10,by=10;
rr(bx-2,by-2,108,13,5);x.fillStyle='rgba(4,12,30,.65)';x.fill();
x.strokeStyle='rgba(0,255,163,.5)';x.lineWidth=1;x.stroke();
for(var s6=0;s6<10;s6++){
if(s6<boost/10){var mg3=x.createLinearGradient(0,by,0,by+9);mg3.addColorStop(0,'#ffe89a');mg3.addColorStop(1,'#ff9a3c');x.fillStyle=mg3}
else x.fillStyle='rgba(90,130,180,.25)';
x.fillRect(bx+1+s6*10.4,by+1,8.4,7);
}
x.font='bold 8.5px Arial';
if(boostOn){x.fillStyle='#ffd75e';x.fillText('تسارع!!',bx+Math.sin(frame*.6)*1.5,by+21)}
else if(boost>=25){x.fillStyle='rgba(255,255,255,'+(.55+.45*Math.sin(frame*.25))+')';x.fillText('التسارع جاهز!',bx,by+21)}
else{x.fillStyle='rgba(255,255,255,.55)';x.fillText('طاقة التسارع',bx,by+21)}
x.fillStyle='rgba(255,255,255,.7)';x.textAlign='right';x.fillText('السرعة '+(speed+(boostOn?4.5:0)).toFixed(1),W-10,20);x.textAlign='left';

if(shielded){x.fillStyle='#00ffa3';x.font='bold 9px Arial';x.textAlign='right';x.fillText('🛡 درع نشط',W-10,34);x.textAlign='left'}

if(boss){
for(var hp3=0;hp3<3;hp3++){
x.save();x.translate(W/2-24+hp3*24,36);x.rotate(.7854);
if(hp3<boss.hp){x.fillStyle='#ff2a3c';if(boss.hp===1){x.shadowColor='#ff2a3c';x.shadowBlur=6+Math.sin(frame*.5)*4}}
else x.fillStyle='rgba(255,255,255,.15)';
x.fillRect(-5.5,-5.5,11,11);x.shadowBlur=0;x.restore();
}
x.font='bold 8px Arial';x.fillStyle='rgba(255,176,184,.9)';x.textAlign='center';x.fillText('الحارس',W/2,52);x.textAlign='left';
}

pops.forEach(function(p3){
x.globalAlpha=Math.max(0,p3.t);
x.font='900 12px Arial';x.textAlign='center';
var py3=p3.y-(1-p3.t)*16;
x.lineWidth=3;x.strokeStyle='rgba(10,20,50,.7)';x.strokeText(p3.txt,p3.sx,py3);
x.fillStyle=p3.c;x.fillText(p3.txt,p3.sx,py3);
});
x.globalAlpha=1;x.textAlign='left';

if(banner){
var bt=banner.t,k=Math.min(bt*3,1),al=bt>.8?(1-bt)/.2:1,sc=1+(1-k)*.8;
x.save();x.translate(W/2,92);x.scale(sc,sc);x.globalAlpha=al*k;
x.font='900 20px Arial';x.textAlign='center';
x.lineWidth=5;x.strokeStyle='rgba(10,20,50,.8)';x.strokeText(banner.txt,0,0);
var tg3=x.createLinearGradient(0,-20,0,8);tg3.addColorStop(0,'#d8ffef');tg3.addColorStop(.5,'#00ffa3');tg3.addColorStop(1,'#086b45');
x.fillStyle=tg3;x.fillText(banner.txt,0,0);
x.restore();x.globalAlpha=1;x.textAlign='left';
}

if(state==='ready'){
x.fillStyle='rgba(2,8,26,.55)';x.fillRect(0,0,W,H);
x.textAlign='center';
x.font='900 24px Arial';x.lineWidth=6;x.strokeStyle='rgba(8,16,40,.9)';x.strokeText('NEON RUN 🛰️',W/2,108);
var tg4=x.createLinearGradient(0,86,0,112);tg4.addColorStop(0,'#d8ffef');tg4.addColorStop(.55,'#00ffa3');tg4.addColorStop(1,'#086b45');
x.fillStyle=tg4;x.fillText('NEON RUN 🛰️',W/2,108);
x.font='bold 11px Arial';x.fillStyle='#ffd75e';x.fillText('𝐒𝐀𝐀𝐃 𝐁𝐎𝐓',W/2,126);
if(BEST>0){x.font='bold 11px monospace';x.fillStyle='#00e6a0';x.fillText('الرقم القياسي: '+BEST,W/2,148)}
x.font='900 15px Arial';x.fillStyle='rgba(255,255,255,'+(.55+.45*Math.sin(frame*.09))+')';x.fillText('المس الشاشة للبدء ▶️',W/2,176);
x.font='600 10px Arial';x.fillStyle='#7a8fc8';x.fillText('اقفز لتفادي الليزر · اجمع الدروع الزرقاء للحماية',W/2,198);
x.textAlign='left';
}

if(state==='dead'){
x.fillStyle='rgba(2,8,26,.5)';x.fillRect(0,0,W,H);
rr(52,84,300,116,14);x.fillStyle='rgba(8,18,46,.9)';x.fill();
x.strokeStyle='rgba(0,255,163,.45)';x.lineWidth=2;x.stroke();
x.textAlign='center';
x.font='900 24px Arial';
var dg3=x.createLinearGradient(0,100,0,124);dg3.addColorStop(0,'#ff8aa0');dg3.addColorStop(1,'#d61f3e');
x.fillStyle=dg3;x.fillText('انتهت الجولة! 💥',W/2,118);
x.font='bold 12px Arial';x.fillStyle='#eaf2ff';x.fillText('النقاط: '+score+'   ·   الطاقة: '+rings,W/2,144);
if(bestNew){x.fillStyle='rgba(255,215,94,'+(.6+.4*Math.sin(frame*.2))+')';x.font='900 13px Arial';x.fillText('★ رقم قياسي جديد: '+best+' ★',W/2,164)}
else{x.fillStyle='#9fd8ff';x.font='bold 12px Arial';x.fillText('أعلى رقم: '+best,W/2,164)}
x.font='700 11px Arial';x.fillStyle='rgba(255,255,255,'+(.5+.5*Math.sin(frame*.1))+')';x.fillText('المس الشاشة للعب مجدداً 🔄',W/2,188);
x.textAlign='left';
}

if(state==='win'){
x.fillStyle='rgba(2,20,10,.55)';x.fillRect(0,0,W,H);
rr(46,74,312,140,16);x.fillStyle='rgba(6,30,20,.92)';x.fill();
x.strokeStyle='rgba(255,215,94,.6)';x.lineWidth=2;x.stroke();
x.textAlign='center';
x.font='900 20px Arial';
var jig2=Math.sin(frame*.15)*2;
x.lineWidth=6;x.strokeStyle='rgba(10,30,10,.85)';x.strokeText('🏆 لقد فزت باللعبة! 🏆',W/2+jig2,102);
var wg3=x.createLinearGradient(0,84,0,116);wg3.addColorStop(0,'#fff3b0');wg3.addColorStop(.5,'#ffd75e');wg3.addColorStop(1,'#ff9a3c');
x.fillStyle=wg3;x.fillText('🏆 لقد فزت باللعبة! 🏆',W/2+jig2,102);
x.font='bold 12px Arial';x.fillStyle='#eaf2ff';x.fillText('هزمت 3 من الروبوتات الحارسة!',W/2,124);
x.fillStyle='#9fffd8';x.fillText('النقاط النهائية: '+score+'   ·   الطاقة: '+rings,W/2,144);
if(bestNew){x.fillStyle='rgba(255,215,94,'+(.6+.4*Math.sin(frame*.2))+')';x.font='900 13px Arial';x.fillText('★ رقم قياسي جديد: '+best+' ★',W/2,164)}
else{x.fillStyle='#9fd8ff';x.font='bold 12px Arial';x.fillText('أعلى رقم: '+best,W/2,164)}
x.font='700 11px Arial';x.fillStyle='rgba(255,255,255,'+(.5+.5*Math.sin(frame*.1))+')';x.fillText('المس الشاشة للعب مجدداً 🔄',W/2,196);
x.textAlign='left';
}
}

function loop(t){update();draw();requestAnimationFrame(loop)}
requestAnimationFrame(loop);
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
                {
                  messageType: 2,
                  messageText: '𝐒𝐀𝐀𝐃 𝐁𝐎𝐓 Neon Runner 🛰️'
                }
              ],
              unifiedResponse: {
                data: Buffer.from(
                  JSON.stringify({
                    response_id: 'saad-neonrun-rich-html',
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
    console.error('[NEON RUNNER ERROR]', e);
    await m.reply('❌ فشل إرسال اللعبة.');
  }
};

handler.help = ['رنر', 'neonrun'];
handler.tags = ['game'];
handler.command = /^(run|neonrun|رنر|مستقبل)$/i;

export default handler;
