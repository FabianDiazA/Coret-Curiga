function gallery(){
  const g=el('div',null,'grid');
  const list=shuffle(order.slice()),step=.5,done_=1.2+list.length*step;
  list.forEach((p,k)=>{const f=fig(p,'div','reveal');f.style.animationDelay=(1.2+k*step)+'s';g.append(f)});
  const vote=btn('🎯 Voting sasaran',()=>{votes={};i=0;passVote()});vote.classList.add('later');vote.style.animationDelay=done_+'s';
  screen(el('h2','🎪 Pameran Stan'),el('p','Debat dulu. Cari yang gambarnya beda.'),g,vote);
  wait=setTimeout(()=>repeat(expoNote,230),(done_+.8)*1000);
  sfx.drum(1.15);list.forEach((p,k)=>sfx.pluk(1.2+k*step));sfx.jreng(done_);
}
function passVote(){
  const v=alive()[i];
  screen(box(chibi(v.char,'idle'),el('p','Kasih HP ke'),el('h1',v.name),el('p','Voting rahasia.')),btn('Gue '+v.name,()=>ballot(v)));
  heartbeat();
}
function ballot(v){
  const g=el('div',null,'grid');
  alive().filter(p=>p!==v).forEach(p=>{const b=btn('',()=>{votes[p.name]=(votes[p.name]||0)+1;i++;i<alive().length?passVote():result()},'');b.className='fig';b.append(standee(p));g.append(b)});
  screen(el('h2',v.name+', tembak siapa?'),g,btn('⏭ Skip',()=>{votes.__skip=(votes.__skip||0)+1;i++;i<alive().length?passVote():result()}));
  heartbeat();
}
function stage(out){
  const s=el('div',null,'range'),aim=el('div',null,'aim');let hit;
  players.filter(p=>p.alive||p===out).forEach(p=>{const t=fig(p,'div','target');if(p===out){t.classList.add('hit');hit=t}s.append(t)});
  s.append(aim);
  // suara dijadwalkan di sini, setelah layar tampil, supaya gak keputus
  requestAnimationFrame(()=>{
    sfx.siren(3.2);sfx.jeng();sfx.shot(3.7);
    const at=t=>[t.offsetLeft+t.offsetWidth/2,t.offsetTop+t.offsetHeight/2];
    const path=shuffle([...s.querySelectorAll('.target')]).slice(0,5).concat(hit).map(at);
    aim.animate(path.map(([x,y])=>({transform:`translate(${x}px,${y}px)`})),{duration:3400,easing:'ease-in-out',fill:'forwards'});
    const [x,y]=at(hit),bang=el('div','💥','bang');bang.style.left=x+'px';bang.style.top=y+'px';
    s.append(bang,el('div',out.role==='imp'?'IMPOSTOR!':out.role==='mw'?'MR WHITE!':'SALAH TEMBAK!','stamp'+(bad(out)?' imp':'')));
  });
  return s;
}
const tally=()=>box(...players.filter(p=>p.name in votes||p.alive).map(p=>el('p',p.name+': '+(votes[p.name]||0)+' suara')),...(votes.__skip?[el('p','Skip: '+votes.__skip+' suara')]:[]));
const truth=()=>box(el('p','Kalimat aslinya'),el('div',prompt,'word'));
function result(){
  const max=Math.max(0,...alive().map(p=>votes[p.name]||0)),skip=votes.__skip||0;
  const top=alive().filter(p=>votes[p.name]===max);
  if(top.length>1||skip>=max){screen(el('h2',skip>=max?'Skip menang. Gak ada yang ditembak.':'Seri. Gak ada yang ditembak.'),tally(),truth(),btn('Ronde berikutnya',newRound));sfx.ting(.2);return}
  const out=top[0];out.alive=false;
  const title=el('h2',out.name+' dibidik...');
  if(out.role==='mw'){
    // Mr White nebak dulu sebelum kalimat asli dibuka
    screen(title,stage(out),...later(tally(),btn('🎩 Kesempatan terakhir Mr White',()=>lastGuess(out))));
    sfx.cheer(4.5);return;
  }
  const w=winner();
  if(w)return end(w,out);
  screen(title,stage(out),...later(tally(),truth(),btn('Ronde berikutnya',newRound)));
  if(bad(out))sfx.cheer(4.5);else sfx.sad(4.5);
  sfx.ting(6.3);
}
const norm=s=>s.toLowerCase().replace(/[^a-z0-9]/g,'');
function lastGuess(mw){
  const x=el('input');x.placeholder='Tulis kalimat crew';
  const send=()=>{
    if(!x.value.trim())return;
    if(norm(x.value)===norm(prompt))return end('mwguess',null);
    const w=winner();if(w)return end(w,null);
    screen(el('h2','Salah! 🤡'),box(el('p',mw.name+' nebak: '+x.value.trim())),truth(),btn('Ronde berikutnya',newRound));sfx.sad(0);sfx.ting(1.7);
  };
  x.onkeydown=e=>{if(e.key==='Enter')send()};
  screen(box(el('h2',mw.name+', satu kesempatan'),el('p','Tebak kalimat crew.'),el('div',hint(prompt),'word'),x),btn('Kunci jawaban',send));
  // musik tegang
  let n=0;repeat(()=>{tone(n++%2?117:110,.45,{type:'triangle',vol:.3});if(n%2)tone(880,.08,{type:'sine',vol:.05,at:.25})},500);
}
// null = lanjut main
function winner(){
  const a=alive(),b=a.filter(bad).length;
  if(!b)return 'crew';
  if(b>=a.length-b||a.length<=3)return 'bad';
  return null;
}
function confetti(set,delay){
  for(let k=0;k<40;k++){const c=el('div',set[rnd(set.length)],'confetti');c.style.left=rnd(95)+'vw';c.style.animationDelay=(delay+Math.random())+'s';c.style.animationFillMode='both';c.onanimationend=()=>c.remove();document.body.append(c)}
}
function end(w,out){
  const delay=out?4.5:0;
  const title=el('h2',w==='crew'?'Crew menang 🎉':w==='mwguess'?'Tebakannya bener. Mr White menang 🎩':'Impostor menang 😈');
  const list=box(el('p','Peran asli'),...players.map(p=>el('p',p.name+': '+ROLE[p.role])));
  const rest=[title,list,truth(),btn('Main lagi (pemain sama)',start),btn('Ganti pemain',count),btn('← Menu',setup)];
  screen(...(out?[el('h2',out.name+' dibidik...'),stage(out),...later(...rest)]:rest));
  sfx.ting(delay+.2);
  if(out)bad(out)?sfx.cheer(delay):sfx.sad(delay);
  if(w==='crew'){sfx.win(delay+1.2);confetti(['🎉','⭐','🎊'],delay)}
  else{sfx.evil(delay+(out?1.8:0));confetti(w==='mwguess'?['🎩','✨','🎊']:['😈','💀','🔥'],delay)}
}
