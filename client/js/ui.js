const app=document.getElementById('app');
let names=[],nImp=1,useMW=false,players=[],prompt='',fake='',used=[],order=[],i=0,votes={},round=0;
const rnd=n=>Math.floor(Math.random()*n);
const shuffle=a=>{for(let k=a.length-1;k>0;k--){const j=rnd(k+1);[a[k],a[j]]=[a[j],a[k]]}return a};
// bunyi berulang sampai pindah layar
function repeat(f,ms){f();loop=setInterval(()=>{if(!document.hidden)f()},ms)}
const heartbeat=()=>repeat(sfx.heart,1100-700*i/alive().length);
/* ---------- alat bantu ---------- */
function el(t,txt,cls){const e=document.createElement(t);if(txt!=null)e.textContent=txt;if(cls)e.className=cls;return e}
let clock;
function screen(...n){clearInterval(clock);clearInterval(loop);clearTimeout(wait);newBus();document.querySelectorAll('.confetti').forEach(c=>c.remove());app.replaceChildren(...n);window.scrollTo(0,0)}
function btn(t,f,cls='big'){const b=el('button',t,cls);b.onclick=f;return b}
function box(...n){const d=el('div',null,'card');d.append(...n);return d}
const alive=()=>players.filter(p=>p.alive);
const bad=p=>p.role!=='crew';
const ROLE={crew:'Crew',imp:'Impostor',mw:'Mr White'};
const hint=s=>s.split(' ').map(w=>w[0]+'_'.repeat(w.length-1)).join(' ');
function pic(p){const m=el('img');m.src=p.img;m.alt='Gambar '+p.name;m.className='sticker';return m}
function standee(p){
  const st=el('div',null,'stand'),duo=el('div',null,'duo');duo.append(chibi(p.char,'wave'),pic(p));st.append(duo,el('b',p.name));return st;
}
function fig(p,tag='div',cls=''){
  const f=el(tag,null,'fig '+cls);f.append(standee(p));return f;
}
const later=(...n)=>{n.forEach(x=>x.classList.add('later'));return n};
