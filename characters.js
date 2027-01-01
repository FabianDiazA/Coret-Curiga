/* ---------- karakter slime (SVG) ---------- */
const INK='#1c1522';
const P=(d,f,w=4)=>`<path d="${d}" fill="${f}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
const L=(d,c=INK,w=4)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const C=(x,y,r,f,w=4)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${INK}" stroke-width="${w}"/>`;
const E=(x,y,a,b,f,w=4)=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}" stroke="${INK}" stroke-width="${w}"/>`;
// [nama, warna badan, warna bayangan]
const COLOR=[['Mint','#6ee7b7','#34c893'],['Stroberi','#ff7b8a','#e5495f'],['Lemon','#ffe066','#f0bd1c'],['Anggur','#b18cff','#8b5fe6'],['Jeruk','#ffa94d','#f07f12'],['Soda','#5fd3f3','#25a9d6'],['Permen','#ffa8d8','#f06fb8'],['Matcha','#a9d65c','#7fae2f'],['Susu','#f7f3ea','#d8d0bf'],['Arang','#5c5f77','#3d3f54']];
const eye=(x,y=128,r=9)=>E(x,y,r,r+3,INK,1)+`<circle cx="${x-3}" cy="${y-5}" r="3.5" fill="#fff"/>`;
const eyes=eye(76)+eye(124),happy=L('M66 130Q76 116 86 130M114 130Q124 116 134 130');
const mouth=(d,f='#7a2233')=>P(d,f,3);
// [nama, gambar muka]
const FACE=[
 ['Senyum',eyes+L('M88 150Q100 162 112 150')],
 ['Ngakak',happy+mouth('M82 146Q100 180 118 146Z')],
 ['Kaget',eye(76,126,11)+eye(124,126,11)+E(100,158,8,11,'#7a2233',3)],
 ['Datar',eyes+L('M88 154H112')],
 ['Kedip',eye(76)+L('M114 130Q124 118 134 130')+L('M88 150Q102 164 116 146')],
 ['Songong',eyes+L('M62 108L88 116M112 112L138 104',INK,6)+L('M88 156Q108 158 118 144')],
 ['Ngamuk',eyes+L('M62 106L90 118M138 106L110 118',INK,6)+mouth('M86 160Q100 142 114 160Z')],
 ['Mewek',eyes+L('M64 112L86 104M136 112L114 104')+L('M88 160Q100 146 112 160')+P('M70 144Q60 164 70 168T70 144Z','#aee3ff',2)],
 ['Melet',happy+L('M84 148H116')+mouth('M92 150Q90 174 102 172T112 150Z','#ff6b8a')],
 ['Melotot',C(76,126,15,'#fff')+C(124,126,15,'#fff')+`<circle cx="78" cy="128" r="5" fill="${INK}"/><circle cx="122" cy="128" r="5" fill="${INK}"/>`+L('M88 156Q94 150 100 156T112 156')]
];
const ring=(x,y)=>`<circle cx="${x}" cy="${y}" r="18" fill="#ffffff33" stroke="${INK}" stroke-width="4"/>`;
const petals=[[0,-13],[12,-4],[8,11],[-8,11],[-12,-4]].map(([x,y])=>C(146+x,76+y,9,'#ff9ecb',3)).join('')+C(146,76,7,'#ffd60a',3);
// [nama, gambar, di belakang badan?] koordinat badan: puncak y=62, dasar y=195
const ACC=[
 ['Topi merah',P('M54 82Q58 36 100 36T146 82Z','#e63946')+P('M130 74Q170 70 184 88Q158 92 134 84Z','#b3202c')],
 ['Peci',P('M62 80L68 38Q100 28 132 38L138 80Q100 66 62 80Z','#1d1a24')],
 ['Mahkota',P('M62 76L56 34L80 52L100 24L120 52L144 34L138 76Q100 66 62 76Z','#ffd60a')+C(100,58,6,'#e63946',3)],
 ['Pesulap',E(100,72,56,11,'#1d1a24')+P('M70 72L74 14H126L130 72Q100 80 70 72Z','#1d1a24')+L('M72 58Q100 66 128 58','#e63946',9)],
 ['Ulang tahun',P('M72 78L100 8L128 78Q100 68 72 78Z','#9b72cf')+L('M86 46L112 54M80 62L118 70','#ffd60a',5)+C(100,10,8,'#ffd60a',3)],
 ['Jerami',E(100,74,76,14,'#e9c46a')+P('M66 72Q68 34 100 34T134 72Z','#e9c46a')+L('M68 64Q100 72 132 64','#e63946',8)],
 ['Koki',P('M72 76V52Q46 50 58 28Q70 14 84 24Q100 2 116 24Q138 12 146 32Q152 52 128 52V76Q100 66 72 76Z','#fff')],
 ['Kupluk',P('M54 84Q52 32 100 32T146 84Q100 66 54 84Z','#2a9d8f')+L('M58 76Q100 60 142 76','#fff',6)+C(100,28,12,'#fff')],
 ['Helm proyek',P('M56 80Q58 32 100 32T144 80Z','#ffb703')+P('M44 80Q100 66 156 80Q160 92 150 90Q100 78 50 90Q40 92 44 80Z','#ffb703')+L('M100 34V68',INK,5)],
 ['Halo',`<ellipse cx="100" cy="30" rx="38" ry="11" fill="none" stroke="#ffd60a" stroke-width="9"/>`],
 ['Tanduk',P('M64 82Q40 60 50 30Q62 56 84 66Z','#e63946')+P('M136 82Q160 60 150 30Q138 56 116 66Z','#e63946')],
 ['Kuping kucing',P('M48 96L46 38L90 70Z','#4a4458')+P('M152 96L154 38L110 70Z','#4a4458')+P('M55 80L55 54L76 70Z','#ff9ecb',2)+P('M145 80L145 54L124 70Z','#ff9ecb',2),1],
 ['Kuping kelinci',E(74,46,14,42,'#fff')+E(126,46,14,42,'#fff')+E(74,46,6,28,'#ff9ecb',2)+E(126,46,6,28,'#ff9ecb',2),1],
 ['Pita',P('M62 70L36 52V88ZM62 70L88 52V88Z','#ff4d8d')+C(62,70,8,'#ff4d8d')],
 ['Bunga',petals],
 ['Tunas',L('M100 66Q96 46 102 34','#3f7d3a',6)+P('M102 36Q120 10 142 24Q128 46 102 36Z','#6cc04a',3)+P('M100 40Q80 22 62 36Q78 54 100 40Z','#6cc04a',3)],
 ['Headphone',L('M40 128Q36 54 100 54T160 128',INK,9)+E(40,132,14,22,'#e63946')+E(160,132,14,22,'#e63946')],
 ['Kacamata',ring(76,128)+ring(124,128)+L('M94 126H106')],
 ['Kacamata hitam',P('M52 116H96Q96 146 74 144T52 116ZM104 116H148Q148 146 126 144T104 116Z','#14101a')+L('M96 120H104M52 118L38 114M148 118L162 114')+L('M62 122L72 136M114 122L124 136','#ffffff88',4)],
 ['Bajak laut',L('M44 98L150 148',INK,5)+E(124,130,17,16,'#14101a')],
 ['Monokel',ring(124,128)+L('M138 140Q152 166 140 188','#ffd60a',3)],
 ['Kumis',P('M100 144Q82 134 68 150Q82 162 100 148Q118 162 132 150Q118 134 100 144Z','#3b2a20',3)],
 ['Masker',P('M68 146Q100 136 132 146L126 178Q100 190 74 178Z','#bfe6f5',3)+L('M68 148L42 134M132 148L158 134',INK,3)+L('M76 158H124M78 168H122',INK,2)],
 ['Plester',`<g transform="rotate(-28 140 156)">`+P('M122 148H158Q166 156 158 164H122Q114 156 122 148Z','#f3c18f',3)+L('M134 154h.1M146 154h.1M140 159h.1',INK,3)+'</g>'],
 ['Dasi kupu',P('M100 180L74 168V194ZM100 180L126 168V194Z','#e63946')+C(100,180,7,'#e63946')],
 ['Dasi',P('M92 170H108L104 180L112 204L100 216L88 204L96 180Z','#1d4ed8',3)],
 ['Syal',P('M36 166Q100 190 164 166L168 184Q100 210 32 184Z','#d62828')+P('M128 188L150 214L130 220L114 194Z','#d62828')],
 ['Kalung emas',L('M62 164Q100 204 138 164','#ffc300',8)+C(100,188,12,'#ffd60a')+`<text x="100" y="193" text-anchor="middle" font-size="14" font-weight="900" fill="${INK}">$</text>`],
 ['Sayap',P('M44 130Q-4 86 2 126Q-8 140 14 146Q4 166 30 162Q30 178 52 166Z','#fff')+P('M156 130Q204 86 198 126Q208 140 186 146Q196 166 170 162Q170 178 148 166Z','#fff'),1],
 ['Jubah',P('M56 104Q10 150 2 204Q40 194 60 208Q100 192 140 208Q160 194 198 204Q190 150 144 104Z','#b3202c'),1]
];
const MAXACC=3;
// badan: tetesan gemuk dengan jambul kecil
const BODY='M100 62C104 50 118 46 124 54C114 54 112 60 116 66C154 78 178 124 178 158C178 188 150 196 100 196S22 188 22 158C22 112 56 62 100 62Z';
function cleanLook(o){
  const n=(v,max)=>Number.isInteger(v)&&v>=0&&v<max?v:0;
  const a=o&&Array.isArray(o.a)?[...new Set(o.a)].filter(k=>Number.isInteger(k)&&k>=0&&k<ACC.length).slice(0,MAXACC):[];
  return{c:n(o&&o.c,COLOR.length),f:n(o&&o.f,FACE.length),a};
}
function charSVG(look,anim='idle'){
  const c=cleanLook(look),[,col,dark]=COLOR[c.c];
  // urutan pakai mengikuti nomor supaya lapisannya selalu rapi (kacamata di atas muka)
  const worn=c.a.slice().sort((x,y)=>x-y).map(k=>ACC[k]);
  return `<svg class="chibi ${anim}" viewBox="-10 -6 220 230" aria-hidden="true">`
   +`<ellipse cx="100" cy="203" rx="78" ry="9" fill="#0003"/>`
   +`<g class="j body" style="transform-origin:100px 198px">`
   +worn.filter(x=>x[2]).map(x=>x[1]).join('')
   +P(BODY,col,5)
   +`<path d="M28 166C40 184 70 188 100 188S160 184 172 166C170 188 146 192 100 192S30 188 28 166Z" fill="${dark}"/>`
   +`<ellipse cx="58" cy="106" rx="8" ry="14" transform="rotate(35 58 106)" fill="#ffffffcc"/><circle cx="46" cy="128" r="4" fill="#ffffffcc"/>`
   +`<ellipse cx="54" cy="150" rx="10" ry="6" fill="#ff4d6d44"/><ellipse cx="146" cy="150" rx="10" ry="6" fill="#ff4d6d44"/>`
   +FACE[c.f][1]
   +worn.filter(x=>!x[2]).map(x=>x[1]).join('')
   +'</g></svg>';
}
function chibi(c,anim){const d=document.createElement('div');d.className='who';d.innerHTML=charSVG(c,anim);return d}
const randomChar=()=>{
  const a=[],n=Math.floor(Math.random()*3);
  while(a.length<n){const k=Math.floor(Math.random()*ACC.length);if(!a.includes(k))a.push(k)}
  return{c:Math.floor(Math.random()*COLOR.length),f:Math.floor(Math.random()*FACE.length),a};
};
