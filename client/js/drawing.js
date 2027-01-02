// area yang dikurung garis tetap putih: telusuri luar dari tepi, sisanya diisi
function fill(cv){
  const g=cv.getContext('2d'),a=g.getImageData(0,0,600,600).data,out=new Uint8Array(360000),q=[];
  const go=k=>{if(!out[k]&&a[k*4+3]<128){out[k]=1;q.push(k)}};
  for(let k=0;k<600;k++){go(k);go(359400+k);go(k*600);go(k*600+599)}
  while(q.length){const k=q.pop(),x=k%600;if(x)go(k-1);if(x<599)go(k+1);if(k>=600)go(k-600);if(k<359400)go(k+600)}
  const c=document.createElement('canvas');c.width=c.height=600;const h=c.getContext('2d'),m=h.createImageData(600,600);
  for(let k=0;k<360000;k++)if(!out[k])m.data.fill(255,k*4,k*4+4);
  h.putImageData(m,0,0);
  g.globalCompositeOperation='destination-over';g.drawImage(c,0,0);g.globalCompositeOperation='source-over';
}
// potong area kosong biar figurnya napak di dudukan
function crop(cv){
  const d=cv.getContext('2d').getImageData(0,0,600,600).data;let x0=600,y0=600,x1=-1,y1=-1;
  for(let y=0;y<600;y++)for(let x=0;x<600;x++)if(d[(y*600+x)*4+3]>20){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}
  if(x1<0)return cv.toDataURL();
  const c=document.createElement('canvas');c.width=x1-x0+1;c.height=y1-y0+1;c.getContext('2d').drawImage(cv,-x0,-y0);return c.toDataURL();
}
const PALET=['#222222','#e63946','#ff9f1c','#ffd60a','#2a9d3f','#1d6fe0','#8e44ad','#8d5524'];
// papan gambar: change(kosong) dipanggil tiap coretan berubah
function makePad(){
  const api={change(){},ver:0};
  const cv=el('canvas');cv.width=cv.height=600;const g=cv.getContext('2d');
  let base=null,strokes=[],cur=null,color='#222222',size=8,erase=false;
  const paint=()=>{api.ver++;g.globalCompositeOperation='source-over';g.clearRect(0,0,600,600);if(base)g.drawImage(base,(600-base.width)/2,(600-base.height)/2);g.lineCap=g.lineJoin='round';
    for(const s of strokes){g.globalCompositeOperation=s.erase?'destination-out':'source-over';g.strokeStyle=s.color;g.lineWidth=s.size;g.beginPath();g.moveTo(...s.pts[0]);for(const q of s.pts)g.lineTo(q[0]+.01,q[1]);g.stroke()}};
  const pos=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left-8)*600/(r.width-16),(e.clientY-r.top-8)*600/(r.height-16)]};
  cv.onpointerdown=e=>{e.preventDefault();cv.setPointerCapture(e.pointerId);cur={color,size,erase,pts:[pos(e)]};strokes.push(cur);api.change(false);paint()};
  cv.onpointermove=e=>{if(cur){cur.pts.push(pos(e));paint()}};
  cv.onpointerup=cv.onpointercancel=()=>cur=null;
  const colors=el('div',null,'tools'),tools=el('div',null,'tools'),sizes=el('div',null,'tools');
  const pick=(row,b)=>{[...row.children].forEach(x=>x.classList.remove('sel'));b.classList.add('sel')};
  PALET.forEach((c,k)=>{const b=btn('',()=>{color=c;erase=false;pick(colors,b)},'c');b.style.background=c;b.setAttribute('aria-label','Warna '+c);if(!k)b.classList.add('sel');colors.append(b)});
  const rubber=btn('🧽',()=>{erase=true;pick(colors,rubber)},'');colors.append(rubber);
  [['Tipis',4],['Sedang',8],['Tebal',22]].forEach(([t,s])=>{const b=btn(t,()=>{size=s;pick(sizes,b)},'');if(s===8)b.classList.add('sel');sizes.append(b)});
  tools.append(btn('↩ Undo',()=>{strokes.pop();api.change(!strokes.length);paint()},''),btn('🗑 Hapus semua',()=>{strokes=[];api.change(true);paint()},''));
  api.nodes=[cv,colors,sizes,tools];
  api.paint=paint;
  api.stop=()=>cur=null;
  // salinan bersih: bagian dalam garis diisi, area kosong dipotong
  api.image=()=>{const c=document.createElement('canvas');c.width=c.height=600;c.getContext('2d').drawImage(cv,0,0);fill(c);return crop(c)};
  // potret kecil kanvas apa adanya, buat dikirim ke CCTV
  api.snap=()=>{const c=document.createElement('canvas');c.width=c.height=300;c.getContext('2d').drawImage(cv,0,0,300,300);return c.toDataURL()};
  api.color=()=>erase?'hapus':color;
  api.load=src=>{const m=new Image();m.onload=()=>{base=m;paint()};m.src=src};
  paint();return api;
}
function draw(p){
  // layar crew dan impostor sengaja sama persis
  const mwr=p.role==='mw';
  const head=mwr?box(el('h2','🎩 LO MR WHITE'),el('div',hint(prompt),'word'),el('p','Tebak, gambar, jangan ketahuan.'))
    :box(el('h2','Kalimat lo'),el('div',p.role==='imp'?fake:prompt,'word'),el('p','Gambar ini. Jangan tulis huruf.'));
  head.classList.add('role');if(mwr)head.classList.add('imp');
  const pad=makePad();let tick,last=DURATION*2,over=false;
  const finish=()=>{if(over)return;over=true;clearInterval(tick);pad.stop();p.img=pad.image();i++;i<order.length?pass():gallery()};
  const done=btn('Selesai',finish);done.disabled=true;
  pad.change=empty=>done.disabled=empty;
  const timer=el('div',null,'timer'),end_=Date.now()+DURATION*1000;
  const count_=()=>{
    const ms=Math.max(0,end_-Date.now()),t=Math.ceil(ms/1000);timer.textContent='⏱ '+t+' detik';timer.classList.toggle('low',t<=10);
    // tik tok, dobel cepat di 5 detik terakhir
    const beat=t<=5?Math.ceil(ms/500):t*2;
    if(t&&t<=10&&beat!==last){last=beat;sfx.tick(beat%2)}
    if(!t){sfx.whistle();finish()}
  };
  const extra=[];
  if(mwr){const peek=el('div',null,'grid');peek.style.display='none';
    order.slice(0,i).forEach(o=>peek.append(fig(o)));
    extra.push(btn('👀 Intip gambar orang',()=>peek.style.display=peek.style.display==='none'?'grid':'none'),peek)}
  screen(timer,head,...extra,...pad.nodes,done);count_();tick=setInterval(count_,100);
}
