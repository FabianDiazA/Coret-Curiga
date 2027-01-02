/* ---------- suara (Web Audio, tanpa file) ---------- */
let ac,master,bus,loop,wait,muted=false,musicOn=true,musicTimer,step_=0;
function audio(){
  if(!ac){const C=window.AudioContext||window.webkitAudioContext;if(!C)return false;ac=new C();master=ac.createGain();master.gain.value=muted?0:1.5;const comp=ac.createDynamicsCompressor();master.connect(comp).connect(ac.destination);newBus()}
  if(ac.state==='suspended')ac.resume();return true;
}
function newBus(){if(!ac)return;if(bus)bus.disconnect();bus=ac.createGain();bus.connect(master)}
function tone(f,dur,{type='square',vol=.12,at=0,to,out=bus}={}){
  if(!ac)return;const t=ac.currentTime+at,o=ac.createOscillator(),g=ac.createGain();
  o.type=type;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+dur);
  g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);o.connect(g).connect(out);o.start(t);o.stop(t+dur+.02);
}
function noise(dur,vol,at=0){
  if(!ac)return;const b=ac.createBuffer(1,Math.ceil(ac.sampleRate*dur),ac.sampleRate),d=b.getChannelData(0);
  for(let k=0;k<d.length;k++)d[k]=(Math.random()*2-1)*(1-k/d.length)**2;
  const s=ac.createBufferSource(),g=ac.createGain();s.buffer=b;g.gain.value=vol;s.connect(g).connect(bus);s.start(ac.currentTime+at);
}
const sfx={
  pop:()=>tone(500,.08,{type:'sine',vol:.2,to:900,out:master}),
  heart:()=>[0,.17].forEach(at=>tone(90,.14,{type:'sine',vol:.6,at,to:42})),
  drum:(dur)=>{for(let t=0;t<dur;t+=.05)noise(.06,.1+.25*t/dur,t)},
  pluk:at=>tone(300,.12,{type:'sine',vol:.3,at,to:700}),
  bzzt:()=>{tone(55,.35,{type:'sawtooth',vol:.4});noise(.3,.35)},
  jreng:at=>{[262,330,392,523].forEach(f=>tone(f,.7,{type:'sawtooth',vol:.08,at}));noise(.5,.3,at)},
  siren:dur=>{for(let t=0;t<dur-.01;t+=.6){tone(600,.3,{type:'sawtooth',vol:.05,at:t,to:1200});tone(1200,.3,{type:'sawtooth',vol:.05,at:t+.3,to:600})}},
  jeng:()=>[1.1,1.7,2.3,2.9].forEach((at,k)=>{const f=98*Math.pow(2,k/12);[f,f*1.5,f*2,f*3].forEach(x=>tone(x,.42,{type:'sawtooth',vol:.2+k*.04,at}));tone(f/2,.45,{type:'square',vol:.3,at});noise(.2,.5+k*.1,at)}),
  cheer:at=>{for(let k=0;k<30;k++)noise(.18,.14,at+k*.04+Math.random()*.05);[523,659,784].forEach((f,k)=>tone(f,.6,{type:'triangle',vol:.1,at:at+k*.08,to:f*1.3}))},
  sad:at=>[[311,0,.35],[294,.4,.35],[277,.8,.35],[262,1.2,.9]].forEach(([f,t,d])=>tone(f,d,{type:'sawtooth',vol:.16,at:at+t,to:f*.93})),
  ting:at=>[1568,1976,2349].forEach((f,k)=>tone(f,.3,{type:'sine',vol:.14,at:at+k*.14})),
  tick:(hi)=>tone(hi?1400:1000,.05,{vol:.12,out:master}),
  whistle:()=>{for(let k=0;k<8;k++)tone(k%2?2100:2400,.07,{type:'sine',vol:.2,at:k*.06,out:master})},
  shot:at=>{noise(.6,1.6,at);noise(.15,1.6,at);tone(160,.6,{type:'sawtooth',vol:.8,at,to:30});tone(70,.7,{type:'square',vol:.6,at,to:30});tone(1900,.5,{type:'triangle',vol:.18,at:at+.3});tone(2850,.4,{type:'sine',vol:.1,at:at+.3})},
  win:at=>[[523,0],[523,.15],[523,.3],[659,.45],[784,.75],[659,1],[1047,1.15]].forEach(([f,t])=>tone(f,.28,{type:'sawtooth',vol:.12,at:at+t})),
  evil:at=>{for(let k=0;k<7;k++)tone(420-k*35,.16,{type:'sawtooth',vol:.14,at:at+k*.19,to:300-k*30});tone(110,.9,{type:'square',vol:.12,at:at+1.4,to:60})}
};
// musik organ putar (waltz buatan sendiri)
const MEL=[659,784,1047,988,880,784,698,880,1175,1047,988,880,784,659,784,880,784,698,659,587,659,523,0,0];
const BASS=[131,131,147,147,131,175,196,131];
function playStep(){
  if(!musicOn||muted||!ac||document.hidden)return;
  const k=step_%MEL.length,b=BASS[Math.floor(k/3)];
  if(MEL[k]){tone(MEL[k],.24,{type:'square',vol:.07,out:master});tone(MEL[k]*2,.2,{type:'sine',vol:.05,out:master})}
  if(k%3===0)tone(b,.25,{type:'triangle',vol:.22,out:master});else{tone(b*2,.1,{type:'triangle',vol:.1,out:master});tone(b*2.5,.1,{type:'triangle',vol:.1,out:master})}
  step_++;
}
musicTimer=setInterval(playStep,210);
document.addEventListener('pointerdown',()=>audio());
document.addEventListener('click',e=>{if(e.target.closest('button')){audio();sfx.pop()}},true);
const muteBtn=document.createElement('button');muteBtn.className='mute';muteBtn.textContent='🔊';muteBtn.setAttribute('aria-label','Matikan atau nyalakan suara');
muteBtn.onclick=()=>{muted=!muted;muteBtn.textContent=muted?'🔇':'🔊';if(master)master.gain.value=muted?0:1.5};
document.body.append(muteBtn);
// musik pameran: marimba santai
const EXPO=[523,0,659,784,0,659,880,784,587,0,698,880,0,698,784,659];
let expo=0;
function expoNote(){
  const k=expo++%EXPO.length;
  if(EXPO[k])tone(EXPO[k],.2,{type:'sine',vol:.2});
  if(k%2===0)tone([131,165,147,196][Math.floor(k/4)%4],.22,{type:'triangle',vol:.22});else noise(.04,.07);
}
