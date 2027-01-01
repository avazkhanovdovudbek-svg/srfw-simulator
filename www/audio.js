// SRFW: звук. Файлы *.wav лежат в папке audio/
(function(){
const NAMES=['engine_idle','engine_taxi','engine_takeoff','engine_cruise','engine_approach','wind','landing_gear','flaps'];
let ctx=null,master,buf={},live={},last=0,prev=null,gearT=0,flapT=0,failed=[];
function seamless(b){const n=Math.floor(b.sampleRate*.08),len=b.length-n,o=ctx.createBuffer(b.numberOfChannels,len,b.sampleRate);
for(let ch=0;ch<b.numberOfChannels;ch++){const s=b.getChannelData(ch),d=o.getChannelData(ch);d.set(s.subarray(0,len));
for(let i=0;i<n;i++){const k=i/n;d[i]=s[i]*k+s[len+i]*(1-k);}}return o;}
function unlock(){if(ctx){if(ctx.state!=='running')ctx.resume();return;}
ctx=new (window.AudioContext||window.webkitAudioContext)();master=ctx.createGain();master.gain.value=0;
const comp=ctx.createDynamicsCompressor();master.connect(comp);comp.connect(ctx.destination);
NAMES.forEach(n=>fetch('audio/'+n+'.wav').then(r=>{if(!r.ok)throw 0;return r.arrayBuffer();}).then(a=>ctx.decodeAudioData(a)).then(b=>buf[n]=seamless(b)).catch(()=>failed.push(n)));}
addEventListener('pointerdown',unlock,true);
function layer(n,vol,rate){let l=live[n];
if(vol<.01){if(l){l.g.gain.setTargetAtTime(0,ctx.currentTime,.1);l.s.stop(ctx.currentTime+.5);delete live[n];}return;}
if(!l){if(!buf[n])return;const s=ctx.createBufferSource(),g=ctx.createGain();s.buffer=buf[n];s.loop=true;g.gain.value=0;s.connect(g);g.connect(master);s.start();
s.onended=()=>{s.disconnect();g.disconnect();};l=live[n]={s,g};}
l.vol=vol;l.g.gain.setTargetAtTime(vol,ctx.currentTime,.15);l.s.playbackRate.setTargetAtTime(rate||1,ctx.currentTime,.2);}
// короткий сигнал или удар
function tone(f,dur,vol,type){const o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime;o.type=type||'square';o.frequency.value=f;
g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);o.connect(g);g.connect(master);o.start(t);o.stop(t+dur);o.onended=()=>g.disconnect();}
let beep=0;
function update(p,c){if(!ctx||ctx.state!=='running')return;const now=performance.now();last=now;
master.gain.setTargetAtTime(.8,ctx.currentTime,.1);
const n=Math.max(0,Math.min(1,p.n1/100)),spd=p.vel.length(),gnd=p.onGround,gear=p.gearAnim,fl=c.flaps||0;
const takeoff=Math.max(0,(n-.65)/.35),low=Math.max(0,1-n/.35),mid=Math.max(0,1-takeoff-low);
const appr=!gnd&&fl>0?1:0,rate=.85+n*.35;
layer('engine_idle',low*.35,rate);
layer('engine_taxi',gnd?mid*.5:0,rate);
layer('engine_approach',appr*mid*.55,rate);
layer('engine_cruise',!gnd&&!appr?mid*.6:0,rate);
layer('engine_takeoff',takeoff*.85,rate);
const air=Math.min(1,spd/220)*Math.max(.5,1-p.alt/25000);
layer('wind',spd>25?air*(.45+fl*.15+(c.spoilers?.15:0)+(gear>.5?.1:0)):0,.8+air*.5);
if(prev){if(Math.abs(gear-prev.gear)>.0005)gearT=now+400;if(fl!==prev.fl)flapT=now+2500;
if(gnd&&!prev.gnd&&prev.vy<-.5){tone(70,.35,Math.min(.9,-prev.vy/5),'sine');tone(900,.15,.08,'sawtooth');}}
layer('landing_gear',now<gearT?.8:0);layer('flaps',now<flapT?.8:0);
if(now>beep){if(p.stall){tone(620,.25,.25);beep=now+400;}else if(p.overspeed){tone(1100,.12,.2);beep=now+250;}
else if(gnd&&spd>2){if(c.brakes>0&&spd>15)tone(1500+Math.random()*300,.08,.03*c.brakes,'sawtooth');else tone(55+Math.random()*20,.09,Math.min(.25,spd/200),'triangle');beep=now+110;}}
prev={gear,fl,gnd,vy:p.vel.y};}
// пауза, выход из полёта или сворачивание: тишина
setInterval(()=>{if(ctx&&performance.now()-last>300)master.gain.setTargetAtTime(0,ctx.currentTime,.08);},200);
document.addEventListener('visibilitychange',()=>{if(ctx)document.hidden?ctx.suspend():ctx.resume();});
window.SRFWSound={update,unlock,state:()=>({loaded:Object.keys(buf).length,failed,layers:Object.fromEntries(Object.entries(live).map(([k,v])=>[k,+v.vol.toFixed(2)]))})};
})();
