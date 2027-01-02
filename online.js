// Kosong = server di alamat yang sama. Isi URL Railway kalau frontend ditaruh di tempat lain.
const SERVER_URL='';
let sock=null,S=null,imgs={},screenKey='',update=()=>{};
const store={get:()=>{try{return JSON.parse(sessionStorage.getItem('coretSesi'))}catch(e){return null}},set:v=>{try{sessionStorage.setItem('coretSesi',JSON.stringify(v))}catch(e){}},clear:()=>{try{sessionStorage.removeItem('coretSesi')}catch(e){}}};
let myName='';

function loadIo(){
  if(window.io)return Promise.resolve();
  return new Promise((ok,no)=>{const s=document.createElement('script');s.src=SERVER_URL+'/socket.io/socket.io.js';s.onload=ok;s.onerror=()=>{s.remove();no()};document.head.append(s)});
}
async function connect(){
  await loadIo();
  if(sock)return;
  sock=SERVER_URL?io(SERVER_URL):io();
  sock.on('state',onState);
  sock.on('chat',m=>{if(S&&S.chat){S.chat.push(m);addMsg(m)}});
  sock.on('cctv',m=>{if(S&&S.watch&&S.watch[m.id]){Object.assign(S.watch[m.id],{img:m.img,color:m.color});update()}});
  sock.on('kicked',()=>{exitOnline(false);alert('Akun ini dibuka di tab lain.')});
  sock.on('connect',resume);
  sock.on('disconnect',()=>banner('Koneksi putus. Nyambungin lagi...'));
}
function resume(){
  banner('');
  const ses=store.get();
  if(ses)sock.emit('resume',ses,r=>{if(r.error){voiceWant=false;stopVoice();store.clear();S=null;screenKey='';onlineStart()}});
}
function banner(t){
  let b=document.getElementById('banner');
  if(!b){b=el('div',null,'badge');b.id='banner';b.style.cssText='position:fixed;top:56px;left:14px;right:14px;z-index:8';document.body.append(b)}
  b.textContent=t;b.hidden=!t;
}
const send=(ev,data,cb)=>sock.emit(ev,data||{},r=>{if(r&&r.error)alert(r.error);else if(cb)cb(r)});
function exitOnline(tell){
  voiceWant=false;stopVoice();
  if(tell&&sock)sock.emit('leave');
  store.clear();S=null;screenKey='';banner('');
  if(sock){sock.disconnect();sock=null}
  history.replaceState(null,'',location.pathname);
  setup();
}

async function onlineStart(){
  musicOn=true;
  screen(box(el('p','Nyambungin ke server...')));
  try{await connect()}catch(e){screen(box(el('h2','Server gak bisa dihubungi'),el('p','Cek internet lo, atau server belum nyala.')),btn('← Menu',setup));return}
  if(store.get()&&sock.connected)return resume();
  if(!store.get())entry();
}
function entry(typed){
  const name=el('input');name.placeholder='Nama lo';name.maxLength=14;name.value=myName;
  const code=el('input');code.placeholder='ID lobby';code.maxLength=5;code.value=typed??(new URLSearchParams(location.search).get('room')||'');code.style.textTransform='uppercase';
  // ketuk karakter buat custom, nama dan ID yang udah diketik gak hilang
  const me=btn('',()=>{myName=name.value;const typed=code.value;dress(mine,()=>{try{localStorage.setItem('coretChar',JSON.stringify(mine))}catch(e){}entry(typed)})},'tile me');
  me.setAttribute('aria-label','Ubah karakter');me.append(chibi(mine,'wave'),el('span','✏️ Ketuk buat ubah'));me.style.cssText='width:100%;height:230px;min-height:0';me.firstChild.style.cssText='width:130px;margin:0 auto';
  const go=(ev,data)=>{myName=name.value.trim();if(!myName){alert('Isi nama dulu.');return}send(ev,{...data,name:myName,char:mine},r=>store.set({code:r.code,token:r.token}))};
  screen(box(me,el('h2','Nama lo?'),name),btn('➕ Buat lobby',()=>go('create')),box(el('p','Atau masuk pakai ID'),code,btn('🚪 Masuk lobby',()=>go('join',{code:code.value}))),btn('← Menu',()=>exitOnline(false)));
}

/* ---------- render berdasarkan kiriman server ---------- */
const meP=()=>S.players.find(p=>p.id===S.you);
const host=()=>S.you===S.hostId;
const asPlayer=p=>({...p,img:imgs[p.id]});
function onState(v){
  if(v.images)imgs=v.images;
  S=v;
  const key=[S.code,S.phase,S.round].join();
  if(key!==screenKey){screenKey=key;musicOn=S.phase==='lobby';({lobby:vLobby,draw:vDraw,gallery:vGallery,forum:vForum,vote:vVote,guess:vGuess,result:vResult,end:vEnd})[S.phase]()}
  update();
  syncVoice();
}
function countdown(label){
  const t=el('div',null,'timer'),end_=Date.now()+S.left;
  const step=()=>{const s=Math.max(0,Math.ceil((end_-Date.now())/1000));t.textContent=label+' '+Math.floor(s/60)+':'+String(s%60).padStart(2,'0');t.classList.toggle('low',s<=10)};
  step();return{node:t,start:()=>{clock=setInterval(step,250)}};
}
const show=(cd,...n)=>{screen(...(cd?[cd.node]:[]),...n);if(cd)cd.start()};
const leaveBtn=()=>btn('← Keluar',()=>{if(confirm('Yakin keluar?'))exitOnline(true)});

function vLobby(){
  imgs={};
  const list=el('div',null,'lobby'),set=el('div'),note=el('p',null,'note'),act=el('div');
  const link=location.origin+location.pathname+'?room='+S.code;
  const share=btn('📤 Share link lobby',async()=>{
    try{if(navigator.share)await navigator.share({title:'Coret Curiga',text:'Mabar sini. ID: '+S.code,url:link});else{await navigator.clipboard.writeText(link);note.textContent='Link kesalin.'}}catch(e){note.textContent=link}
  });
  screen(el('h2','Lobby '+S.code),share,note,list,box(set),act,leaveBtn());
  update=()=>{
    const n=S.players.length,s=S.settings;
    list.replaceChildren(...S.players.map(p=>{const d=el('div',null,p.connected?'':'off');d.append(chibi(p.char,'idle'),el('b',(p.id===S.hostId?'👑 ':'')+p.name),el('small',p.ready?'✅ Siap':'...'));return d}));
    const row=(label,d)=>{const r=el('div',null,'pick'),a=btn('−',()=>send('settings',{imp:s.imp-d}),''),b=btn('+',()=>send('settings',{imp:s.imp+d}),'');a.disabled=b.disabled=!host();r.append(a,el('span',label),b);return r};
    const mw=btn(n<5?'Mr White (min. 5 orang)':'Mr White: '+(s.mw?'ADA ✅':'GAK ADA'),()=>send('settings',{mw:!s.mw}));mw.disabled=!host()||n<5;
    const dur=el('div',null,'tools');dur.append(el('b','Diskusi: '),...[1,2,3].map(m=>{const b=btn(m+' menit',()=>send('settings',{talk:m}),s.talk===m?'sel':'');b.disabled=!host();return b}));
    set.replaceChildren(row('Impostor: '+s.imp,1),mw,dur);
    const me_=meP();
    if(host()){const b=btn(n<3?'Butuh minimal 3 orang':'▶ Mulai game',()=>send('start'));b.disabled=n<3;act.replaceChildren(b)}
    else act.replaceChildren(btn(me_.ready?'✅ Gue siap':'✋ Siap',()=>send('ready',{v:!me_.ready})),el('p','Nunggu host mulai.','note'));
  };
}

function vDraw(){
  if(!meP().alive)return vCctv();
  const cd=countdown('⏱'),sc=S.secret,pad=makePad();
  const head=sc.mw?box(el('h2','🎩 LO MR WHITE'),el('div',sc.text,'word'),el('p','Tebak, gambar, jangan ketahuan.')):box(el('h2','Kalimat lo'),el('div',sc.text,'word'),el('p','Gambar ini. Jangan tulis huruf.'));
  head.classList.add('role');
  let dirty=false,sent=false;
  const done=btn('Selesai',()=>{pad.stop();send('done',{img:pad.image()})});done.disabled=!S.myImg;
  pad.change=()=>{dirty=true;done.disabled=false};
  if(S.myImg)pad.load(S.myImg);
  const draw_=el('div');
  const extra=[];
  if(sc.mw){const peek=el('div',null,'strip');extra.push(btn('👀 Intip gambar orang',()=>send('peek',{},r=>peek.replaceChildren(...r.list.map(o=>fig({...S.players.find(p=>p.id===o.id),img:o.img}))))),peek)}
  draw_.append(head,...extra,...pad.nodes,done);
  const wait_=el('div'),who=el('div',null,'lobby');
  wait_.append(box(chibi(mine,'dance'),el('h2','Nunggu yang lain')),who,btn('✏️ Edit lagi',()=>send('undone')));
  show(cd,draw_,wait_);
  const end_=Date.now()+S.left;
  // kirim cadangan berkala, dan kiriman terakhir sebelum waktu habis
  wait=setTimeout(function tick(){
    const last=end_-Date.now()<2600;
    if(!meP().done&&(dirty||(last&&!sent))){dirty=false;sent=last;sock.emit('draft',{img:pad.image()})}
    wait=setTimeout(tick,end_-Date.now()<4000?300:3000);
  },1500);
  // selama ada yang nonton CCTV, kirim coretan tiap berubah
  let seen=0;
  loop=setInterval(()=>{
    if(!S.watched){seen=0;return}
    if(pad.ver!==seen){seen=pad.ver;sock.emit('live',{img:pad.snap(),color:pad.color()})}
  },700);
  update=()=>{
    const d=meP().done;draw_.hidden=d;wait_.hidden=!d;
    who.replaceChildren(...S.players.filter(p=>p.alive).map(p=>{const c=el('div',null,p.connected?'':'off');c.append(chibi(p.char,'idle'),el('b',p.name),el('small',!p.connected?'putus':p.done?'✅ udah':'✏️ gambar'));return c}));
  };
}

/* ---------- CCTV buat yang udah ketembak ---------- */
const BLANK_CCTV='data:image/gif;base64,R0lGODlhAQABAIAAAP///wAAACH5BAEAAAAALAAAAAABAAEAAAICRAEAOw==';
// semut-semut garis di monitor rusak
function noiseOn(c){
  const g=c.getContext('2d'),w=c.width,h=c.height;g.fillStyle='#050505';g.fillRect(0,0,w,h);
  for(let k=0;k<90;k++){const v=60+rnd(190);g.fillStyle=`rgb(${v},${v},${v})`;g.fillRect(rnd(w),rnd(h),1+rnd(14),1)}
  for(let k=0;k<2;k++){g.fillStyle='#ffffff99';g.fillRect(0,rnd(h),w,1)}
}
const CRACK='<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M62 30L40 0M62 30L100 8M62 30L96 58L100 74M62 30L50 62L58 100M62 30L24 48L0 46M62 30L30 18L0 10M40 22L52 44L76 44L74 20L56 16Z" fill="none" stroke="#ffffffcc" stroke-width="1" vector-effect="non-scaling-stroke"/></svg>';
function vCctv(){
  const cd=countdown('📹'),head=el('h2','📹 Ruang CCTV'),grid=el('div',null,'cctv'),pov=el('div');
  pov.hidden=true;
  let open=null;
  const others=S.players.filter(p=>p.id!==S.you),screens=[];
  const monitors=others.map(p=>{
    const b=btn('',null,'monitor'),name=el('b',p.name);
    if(p.alive){
      const img=el('img');img.alt='Kanvas '+p.name;img.src=BLANK_CCTV;
      b.append(img,el('span','● REC','rec'),name);
      b.onclick=()=>{open=p.id;update()};
    }else{
      b.classList.add('dead');if(p.diedRound===S.round-1)b.classList.add('glitch');
      const c=el('canvas');c.width=90;c.height=90;screens.push(c);noiseOn(c);
      const crack=el('div',null,'crack');crack.innerHTML=CRACK;
      b.append(c,crack,el('span','ERROR\nSINYAL HILANG','err'),name);
      b.onclick=()=>sfx.bzzt();
    }
    grid.append(b);return b;
  });
  // layar POV: sama kayak layar si pemain, tapi semua tombol mati
  const title=el('h2',null,'povtitle'),ptitle=el('h2'),word=el('div',null,'word'),note=el('p'),card=box(ptitle,word,note),view=el('img',null,'povimg'),colors=el('div',null,'tools'),tools=el('div',null,'tools'),sizes=el('div',null,'tools'),done=btn('Selesai',null);
  card.classList.add('role');view.alt='Kanvas yang ditonton';view.src=BLANK_CCTV;
  PALET.forEach(c=>{const b=btn('',null,'c');b.style.background=c;colors.append(b)});colors.append(btn('🧽',null,''));
  ['Tipis','Sedang','Tebal'].forEach(t=>sizes.append(btn(t,null,'')));
  tools.append(btn('↩ Undo',null,''),btn('🗑 Hapus semua',null,''));
  [colors,sizes,tools].forEach(r=>[...r.children].forEach(b=>b.disabled=true));done.disabled=true;
  pov.append(btn('← CCTV',()=>{open=null;update()}),title,card,view,colors,sizes,tools,done);
  show(cd,head,grid,pov);
  loop=setInterval(()=>screens.forEach(noiseOn),90);
  update=()=>{
    const w=S.watch||{};
    others.forEach((p,k)=>{
      if(!w[p.id])return;
      const now=S.players.find(x=>x.id===p.id),m=monitors[k];
      m.querySelector('img').src=w[p.id].img||BLANK_CCTV;
      m.querySelector('b').textContent=p.name+(!now.connected?' (putus)':now.done?' ✅':' ✏️');
    });
    const t=open&&w[open];
    head.hidden=grid.hidden=!!t;pov.hidden=!t;
    if(!t)return;
    title.textContent='👁 POV '+S.players.find(x=>x.id===open).name;
    ptitle.textContent=t.mw?'🎩 MR WHITE':'Kalimat dia';word.textContent=t.text;
    note.textContent=S.players.find(x=>x.id===open).done?'Udah selesai gambar.':'Lagi gambar...';
    view.src=t.img||BLANK_CCTV;
    [...colors.children].forEach((b,k)=>b.classList.toggle('sel',t.color===(PALET[k]||'hapus')));
  };
}

function vGallery(){
  const g=el('div',null,'grid'),list=S.players.filter(p=>p.alive).map(asPlayer),step=.5,done_=1.2+list.length*step;
  list.forEach((p,k)=>{const f=fig(p,'div','reveal');f.style.animationDelay=(1.2+k*step)+'s';g.append(f)});
  screen(el('h2','🎪 Pameran Stan'),el('p','Siap-siap debat.'),g);
  sfx.drum(1.15);list.forEach((p,k)=>sfx.pluk(1.2+k*step));sfx.jreng(done_);
  update=()=>{};
}

let chatLog=null;
function addMsg(m){
  if(!chatLog)return;
  const d=el('div',null,'msg'+(m.id===S.you?' self':''));d.append(el('b',m.name),el('span',m.text));chatLog.append(d);chatLog.scrollTop=chatLog.scrollHeight;
}
function vForum(){
  const cd=countdown('💬 Diskusi'),strip=el('div',null,'strip');
  S.players.filter(p=>p.alive).forEach(p=>strip.append(fig(asPlayer(p))));
  chatLog=el('div',null,'chat');
  const alive_=meP().alive,x=el('input');x.maxLength=80;x.disabled=!alive_;x.placeholder=alive_?'Ketik tuduhan lo':'Arwah dilarang bacot';
  const go=()=>{const t=x.value.trim();if(t){send('chat',{text:t});x.value=''}};x.onkeydown=e=>{if(e.key==='Enter')go()};
  const kirim=btn('Kirim',go,'');kirim.disabled=!alive_;
  const bar=el('div',null,'send');bar.append(x,kirim);
  const agree=btn('',()=>send('agree'));
  show(cd,strip,chatLog,bar,agree);
  (S.chat||[]).forEach(addMsg);
  update=()=>{
    const a=S.players.filter(p=>p.alive&&p.connected);
    agree.textContent='✋ Siap voting ('+a.filter(p=>p.agree).length+'/'+a.length+')';
    agree.disabled=!alive_||meP().agree;
  };
}

function vVote(){
  const cd=countdown('🗳'),g=el('div',null,'grid'),info=el('p'),skip=btn('⏭ Skip',()=>send('vote',{target:'skip'}));
  const alive_=meP().alive;
  S.players.filter(p=>p.alive&&p.id!==S.you).forEach(p=>{const b=btn('',()=>send('vote',{target:p.id}),'');b.className='fig';b.append(standee(asPlayer(p)));g.append(b)});
  show(cd,el('h2',alive_?'Tembak siapa?':'Yang masih idup lagi voting...'),info,g,...(alive_?[skip]:[]));
  heartbeat_();
  update=()=>{
    const me_=meP(),a=S.players.filter(p=>p.alive&&p.connected);
    info.textContent=(me_.voted?'Suara lo masuk. ':'')+a.filter(p=>p.voted).length+'/'+a.length+' udah voting';
    [...g.children].forEach(b=>b.disabled=!alive_||me_.voted);skip.disabled=me_.voted;
  };
}
const heartbeat_=()=>repeat(sfx.heart,800);

// siapkan daftar pemain buat arena tembak
function arena(){
  players=S.players.map(asPlayer);
  return players.find(p=>p.id===S.result.out);
}
const talliness=()=>box(...S.players.filter(p=>S.result.tally[p.id]||p.alive).map(p=>el('p',p.name+': '+(S.result.tally[p.id]||0)+' suara')),el('p','Skip: '+(S.result.tally.skip||0)+' suara'));
function vGuess(){
  const out=arena();out.role='mw';
  const cd=countdown('⏱'),mineTurn=S.result.out===S.you;
  const x=el('input');x.placeholder='Tulis kalimat crew';x.maxLength=60;
  const ok=btn('Kunci jawaban',()=>send('guess',{text:x.value}));
  const panel=mineTurn?box(el('h2','Satu kesempatan'),el('div',S.result.hint,'word'),x,ok):box(el('p',out.name+' lagi nebak kalimat crew...'));
  show(cd,el('h2',out.name+' dibidik...'),stage(out),...later(panel));
  sfx.cheer(4.5);update=()=>{};
}
function vResult(){
  const r=S.result,next=host()?btn('Ronde berikutnya',()=>send('next')):el('p','Ronde berikutnya sebentar lagi.','note');
  const truthBox=box(el('p','Kalimat aslinya'),el('div',r.prompt,'word'));
  update=()=>{};
  if(!r.out){screen(el('h2',r.skipped?'Skip menang. Gak ada yang ditembak.':'Seri. Gak ada yang ditembak.'),talliness(),truthBox,next);sfx.ting(.2);return}
  const out=arena();out.role=r.outRole;
  // Mr White yang salah tebak sudah lihat animasi tembaknya
  if(r.outRole==='mw'){screen(el('h2','Tebakan Mr White salah 🤡'),talliness(),truthBox,next);sfx.sad(0);return}
  screen(el('h2',out.name+' dibidik...'),stage(out),...later(talliness(),truthBox,next));
  if(r.outRole==='crew')sfx.sad(4.5);else sfx.cheer(4.5);
}
function vEnd(){
  const r=S.result,shot=r.out&&r.outRole!=='mw',out=r.out?arena():null;
  const title=el('h2',r.winner==='crew'?'Crew menang 🎉':r.winner==='mw'?'Tebakannya bener. Mr White menang 🎩':'Impostor menang 😈');
  const list=box(el('p','Peran asli'),...S.players.map(p=>el('p',p.name+': '+ROLE[p.role])));
  const act=el('div');
  const rest=[title,list,box(el('p','Kalimat aslinya'),el('div',r.prompt,'word')),act,leaveBtn()];
  if(shot){out.role=r.outRole;screen(el('h2',out.name+' dibidik...'),stage(out),...later(...rest))}else screen(...rest);
  const delay=shot?4.5:0;
  if(r.winner==='bad'){sfx.evil(delay);confetti(['😈','💀','🔥'],delay)}else{sfx.win(delay);confetti(['🎉','⭐','🎊'],delay)}
  update=()=>act.replaceChildren(host()?btn('Balik ke lobby',()=>send('lobby')):el('p','Nunggu host balik ke lobby.','note'));
}
