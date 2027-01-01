let chars=[];
/* ---------- menu & setup ---------- */
// karakter pemilik HP, disimpan kalau browser mengizinkan
let mine={c:0,f:0,a:[]};
try{const m=JSON.parse(localStorage.getItem('coretChar'));if(m&&'c' in m)mine=cleanLook(m)}catch(e){}
function setup(){
  musicOn=true;
  const me=btn('',()=>dress(mine,()=>{try{localStorage.setItem('coretChar',JSON.stringify(mine))}catch(e){}setup()}),'tile me');
  me.setAttribute('aria-label','Ubah karakter');me.append(chibi(mine,'wave'),el('span','✏️ Ketuk buat ubah'));
  const off=btn('',count,'tile off');off.append(el('i','📱'),el('b','Offline'),el('span','1 HP digilir'));
  const on=btn('',onlineStart,'tile on');on.append(el('i','🌐'),el('b','Online'),el('span','Mabar beda HP'));
  const bento=el('div',null,'bento');bento.append(me,off,on);
  screen(el('h1','🎪 Coret Curiga'),bento,box(el('p','Gambar kalimat lo. Ada yang kalimatnya beda. Cari, terus tembak.')));
}
// layar custom: slime di panggung, tab kategori, kotak pilihan bergambar
function dress(c,back){
  musicOn=true;
  const view=el('div',null,'preview'),tabs=el('div',null,'tabs'),grid=el('div',null,'opts'),note=el('p',null,'note');
  let tab='c';
  const thumb=look=>{const d=el('div');d.className='who';d.innerHTML=charSVG(look,'thumb');return d};
  const draw_=(keep=true)=>{
    const y=keep?grid.scrollTop:0;
    view.replaceChildren(chibi(c,'wave'));
    tabs.replaceChildren(...[['c','🎨','Warna'],['f','🙂','Muka'],['a','🎩','Aksesoris']].map(([key,icon,label])=>{
      const b=btn('',()=>{tab=key;draw_(false)},tab===key?'sel':'');b.append(el('i',icon),el('span',label));return b;
    }));
    note.textContent=tab==='a'?'Kepasang '+c.a.length+'/'+MAXACC+'. Ketuk lagi buat lepas.':'';
    const list={c:COLOR,f:FACE,a:ACC}[tab];
    grid.replaceChildren(...list.map(([name],k)=>{
      const on=tab==='a'?c.a.includes(k):c[tab]===k;
      const b=btn('',()=>{
        if(tab!=='a')c[tab]=k;else c.a=on?c.a.filter(x=>x!==k):[...c.a,k];
        draw_();
      },on?'sel':'');
      b.disabled=tab==='a'&&!on&&c.a.length>=MAXACC;
      b.setAttribute('aria-label',name);b.append(thumb(tab==='a'?{...c,a:[k]}:{...c,[tab]:k}),el('span',name));return b;
    }));
    grid.scrollTop=y;
  };
  draw_();
  screen(view,tabs,note,grid,btn('🎲 Acak',()=>{Object.assign(c,randomChar());draw_()}),btn('✅ Selesai',back));
}
function count(){
  musicOn=true;
  const g=el('div',null,'nums');
  for(let n=3;n<=10;n++)g.append(btn(String(n),()=>{names=Array.from({length:n},(_,k)=>names[k]||'');chars[0]={...mine};nImp=1;useMW=false;roles()},''));
  screen(el('h2','Berapa orang?'),g,btn('← Menu',setup));
}
// batas impostor: tabel 3-4=1, 5-6=2, 7-8=3, 9-10=4, dan penjahat harus lebih sedikit dari crew
const maxImp=(n,mw)=>Math.min(Math.floor((n-1)/2),Math.floor((n-1)/2)-(mw?1:0));
function roles(){
  const n=names.length;if(n<5)useMW=false;
  nImp=Math.min(nImp,maxImp(n,useMW));
  const g=el('div',null,'nums');
  for(let k=1;k<=maxImp(n,useMW);k++)g.append(btn(String(k),()=>{nImp=k;roles()},k===nImp?'sel':''));
  const mw=btn(n<5?'Mr White (min. 5 orang)':'Mr White: '+(useMW?'ADA ✅':'GAK ADA'),()=>{useMW=!useMW;roles()});mw.disabled=n<5;
  screen(el('h2','Berapa impostor?'),g,mw,btn('Lanjut',()=>nameStep(0)),btn('← Balik',count));
}
function nameStep(k){
  musicOn=true;
  const x=el('input');x.placeholder='Nama pemain '+(k+1);x.value=names[k];x.maxLength=14;
  const last=k===names.length-1;
  const next=()=>{
    const v=x.value.trim()||'Pemain '+(k+1);
    if(names.slice(0,k).includes(v)){alert('Nama jangan kembar.');return}
    names[k]=v;last?start():nameStep(k+1);
  };
  x.onkeydown=e=>{if(e.key==='Enter')next()};
  // pemain 1 pakai char dari menu, sisanya diacak; ketuk char buat ubah
  const c=chars[k]||(chars[k]=k?randomChar():{...mine});
  const me=btn('',()=>{names[k]=x.value;dress(c,()=>nameStep(k))},'namechar');me.setAttribute('aria-label','Ubah karakter');me.append(chibi(c,'wave'),el('span','✏️ Ubah'));
  const card=box(el('p','Pemain '+(k+1)+' dari '+names.length),me,el('h2','Lo siapa?'),x);card.classList.add('spin');
  screen(card,btn(last?'Mulai':'Lanjut',next),btn('← Balik',()=>{names[k]=x.value;k?nameStep(k-1):roles()}));
}
/* ---------- main ---------- */
function start(){
  if(new Set(names).size<names.length){alert('Nama jangan kembar.');return}
  musicOn=false;
  players=names.map((name,k)=>({name,alive:true,role:'crew',img:'',char:chars[k]||(chars[k]=randomChar())}));
  const deck=shuffle(players.slice());
  for(let k=0;k<nImp;k++)deck[k].role='imp';
  if(useMW)deck[nImp].role='mw';
  round=0;newRound();
}
function newRound(){
  round++;i=0;
  if(used.length===PAIRS.length)used=[];
  const left=PAIRS.map((_,k)=>k).filter(k=>!used.includes(k)),id=left[rnd(left.length)];used.push(id);
  [prompt,fake]=PAIRS[id];
  order=shuffle(alive());order.forEach(p=>p.img='');
  // Mr White tidak jalan pertama, biar ada yang bisa diintip
  if(order[0].role==='mw'){const j=1+rnd(order.length-1);[order[0],order[j]]=[order[j],order[0]]}
  pass();
}
function pass(){
  const p=order[i];
  screen(el('h2','Ronde '+round),box(chibi(p.char,'dance'),el('p','Kasih HP ke'),el('h1',p.name),el('p','Yang lain jangan ngintip.')),btn('Gue '+p.name+', lihat kalimat',()=>draw(p)));
}
