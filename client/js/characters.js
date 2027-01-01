/* ---------- karakter chibi bersendi (SVG) ---------- */
const INK='#1c1522',SKIN='#f3b98f';
const P=(d,f,w=4)=>`<path d="${d}" fill="${f}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
const L=(d,c=INK,w=4)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const C=(x,y,r,f,w=4)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${INK}" stroke-width="${w}"/>`;
const E=(x,y,a,b,f,w=4)=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}" stroke="${INK}" stroke-width="${w}"/>`;
const HC='#2b2126';
const shine=L('M55 52Q68 36 88 33','#ffffff66',6);
const cap=P('M32 92Q24 24 100 22Q176 24 168 92Q158 62 134 54Q108 74 62 66Q42 72 32 92Z',HC)+shine;
const veil=c=>[P('M100 14C36 14 22 66 28 112Q30 150 52 178L148 178Q170 150 172 112C178 66 164 14 100 14Z',c),
  P('M100 14C36 14 22 66 32 108C34 66 60 42 100 42S166 66 168 108C178 66 164 14 100 14Z',c)+L('M40 116Q52 158 100 158T160 116',c,13)+L('M46 125Q62 155 100 156T154 125',INK,3)];
// [nama, lapisan belakang, lapisan depan]
const HAIR={
 m:[['Gondrong',P('M34 70Q20 130 8 148Q40 158 62 138L138 138Q160 158 192 148Q180 130 166 70Z',HC),cap],
  ['Belah samping','',P('M32 94Q22 20 104 20Q178 26 168 94Q160 58 130 50Q112 40 104 30Q92 66 46 70Q36 78 32 94Z',HC)+shine],
  ['Jabrik','',P('M32 90L26 50L48 56L46 22L76 38L94 8L114 34L146 14L146 44L176 40L164 62L170 90Q150 58 100 56T32 90Z',HC)],
  ['Kribo',C(46,76,30,HC)+C(154,76,30,HC)+C(62,42,32,HC)+C(138,42,32,HC)+C(100,30,34,HC),P('M36 80Q50 42 100 40T164 80Q140 62 100 64T36 80Z',HC,3)],
  ['Mohawk','',P('M80 56Q72 4 100 6Q134 0 122 56Q102 44 80 56Z','#d6336c')],
  ['Botak','',L('M62 48Q74 36 90 34','#ffffffaa',7)],
  ['Cepak','',P('M36 76Q38 28 100 28T164 76Q140 50 100 52T36 76Z','#4a3b36')],
  ['Poni mangkok','',P('M30 102Q16 20 100 18T170 102L154 98L152 68Q100 82 48 68L46 98Z',HC)+shine],
  ['Peci','',P('M38 80Q36 60 46 56L154 56Q164 60 162 80Q130 66 100 68T38 80Z',HC)+P('M46 58L52 18Q100 4 148 18L154 58Q100 46 46 58Z','#14101a')],
  ['Topi','',P('M34 74Q30 20 100 20T166 74Z','#1d6fe0')+P('M30 72Q100 54 170 72Q190 86 186 90Q110 68 30 82Z','#144fa3')]],
 f:[['Panjang',P('M100 16C40 16 24 66 26 112L20 188Q50 198 70 180L130 180Q150 198 180 188L174 112C176 66 160 16 100 16Z',HC),cap],
  ['Bob',P('M100 18C38 18 26 68 24 140Q50 154 66 134L134 134Q150 154 176 140C174 68 162 18 100 18Z','#5a3825'),P('M32 96Q26 22 100 22T168 96Q154 56 122 50Q96 76 32 96Z','#5a3825')+shine],
  ['Kuncir kuda',P('M140 36Q200 30 190 104Q188 140 168 158Q172 106 150 78Z',HC),cap+C(150,40,9,'#e63946')],
  ['Kuncir dua',P('M36 70Q-6 92 10 150Q30 160 40 130L50 96Z',HC)+P('M164 70Q206 92 190 150Q170 160 160 130L150 96Z',HC),cap+C(34,74,8,'#ffd60a')+C(166,74,8,'#ffd60a')],
  ['Cepol',C(100,18,24,HC),cap+L('M80 30Q100 40 120 30','#e63946',6)],
  ['Keriting',[[36,80],[30,112],[40,142],[164,80],[170,112],[160,142],[62,44],[138,44],[100,30]].map(([x,y])=>C(x,y,23,'#6b3b22')).join(''),P('M34 88Q40 62 56 66Q60 46 82 56Q92 38 108 54Q132 40 144 66Q164 60 166 88Q156 34 100 34T34 88Z','#6b3b22')],
  ['Hijab pink',...veil('#d9879f')],
  ['Hijab navy',...veil('#31447a')],
  ['Pixie','',P('M34 104Q20 20 100 20Q180 20 168 100Q158 70 150 62Q130 80 90 70Q100 60 100 52Q76 74 46 76Q38 84 34 104Z','#8a2f2f')+shine],
  ['Kepang',[0,1,2,3,4].map(k=>E(36-k*4,112+k*18,13-k,12,HC)+E(164+k*4,112+k*18,13-k,12,HC)).join(''),cap+C(19,200,6,'#2ec4b6')+C(181,200,6,'#2ec4b6')]]
};
const eye=x=>E(x,100,9,13,INK,1)+`<circle cx="${x-3}" cy="94" r="4" fill="#fff"/><circle cx="${x+3}" cy="106" r="2" fill="#fff"/>`;
const eyes=eye(74)+eye(126),happy=L('M63 104Q74 90 85 104M115 104Q126 90 137 104'),brow=(a=0)=>L(`M62 ${80+a}Q74 ${74} 86 ${80-a}M114 ${80-a}Q126 74 138 ${80+a}`);
const nose=L('M95 112Q100 118 105 112',INK,3),blush='<ellipse cx="56" cy="118" rx="10" ry="6" fill="#ff6b6b55"/><ellipse cx="144" cy="118" rx="10" ry="6" fill="#ff6b6b55"/>';
const FACE=[
 ['Kaget',brow()+eyes+E(100,128,7,9,'#7a2233',3)],
 ['Senyum',brow()+eyes+L('M84 124Q100 140 116 124')+blush],
 ['Ngakak',brow()+happy+P('M80 122Q100 154 120 122Z','#7a2233',3)],
 ['Datar',brow()+eyes+L('M86 130H114')],
 ['Kedip',brow()+eye(74)+L('M115 104Q126 90 137 104')+L('M86 126Q102 138 118 122')],
 ['Songong',brow(-4)+eyes+`<path d="M62 84H88V99H62ZM112 84H138V99H112Z" fill="${SKIN}"/>`+L('M62 99H86M114 99H138')+L('M86 132Q104 134 118 120')],
 ['Ngamuk',brow(-8)+eyes+P('M84 136Q100 116 116 136Z','#7a2233',3)],
 ['Mewek',brow(7)+eyes+L('M86 134Q100 122 114 134')+P('M70 116Q60 134 70 138T70 116Z','#7ecbff',2)],
 ['Melet',brow()+happy+L('M82 124H118')+P('M92 126Q90 148 102 146T112 126Z','#ff6b8a',3)],
 ['Kacamata',brow()+eyes+L('M56 100a18 18 0 1 0 36 0a18 18 0 1 0 -36 0M108 100a18 18 0 1 0 36 0a18 18 0 1 0 -36 0M92 98H108',INK,3)+L('M86 128Q100 138 114 128')]
];
const stripes=c=>L('M74 168H126M72 184H128M72 200H128',c,7);
const dots=c=>[[82,164],[116,168],[96,184],[80,200],[118,202]].map(([x,y])=>C(x,y,5,c,2)).join('');
const opened=`<path d="M88 152H112V213H88Z" fill="#fff"/>`+L('M88 154V213M112 154V213',INK,3);
const collar=P('M84 152L100 166L90 174ZM116 152L100 166L110 174Z','#fff',3);
const hood=L('M78 154Q100 182 122 154',INK,4)+L('M92 172V188M108 172V188','#fff',3)+L('M82 200H118',INK,3);
const star=P('M100 166l6 12 13 2-9 9 2 13-12-6-12 6 2-13-9-9 13-2Z','#ffd60a',2);
// [nama, warna badan, hiasan, lengan pendek?]
const TOP={
 m:[['Jaket teal','#2e6f86',opened],['Kaos merah','#e63946','',1],['Hoodie abu','#8d99ae',hood],['Kemeja dasi','#f4f4f4',collar+P('M96 166h8l5 28-9 10-9-10Z','#c1121f',2)],['Batik','#4a3470',collar+dots('#d4a24c')],['Belang','#ffffff',stripes('#1d6fe0'),1],['Jersey 10','#2a9d3f','<text x="100" y="196" text-anchor="middle" font-size="28" font-weight="900" fill="#fff">10</text>',1],['Sweater kuning','#f4b400',L('M82 154Q100 170 118 154')+L('M74 204H126',INK,3)],['Kaos bintang','#22202a',star,1],['Rompi','#f4f4f4',P('M74 154L94 154L100 186L106 154L126 154L128 212L72 212Z','#7f5539',3)]],
 f:[['Cardigan','#7aa874',opened],['Kaos pink','#ff7aa8','',1],['Hoodie ungu','#9b72cf',hood],['Blus pita','#fff4e0',collar+P('M100 172L84 164V182ZM100 172L116 164V182Z','#e63946',2)+C(100,172,4,'#e63946',2)],['Batik','#8a3b2a',collar+dots('#f2c14e')],['Belang','#ffffff',stripes('#e63946'),1],['Gamis','#d9879f',P('M74 200L62 262Q100 274 138 262L126 200Z','#d9879f')+L('M100 154V262',INK,2)],['Sweater biru','#7ecbff',L('M82 154Q100 170 118 154')+star],['Jaket denim','#4673a8',opened+L('M76 176h10M114 176h10','#fff',3)],['Polkadot','#22202a',dots('#fff'),1]]
};
// [nama, warna, model]  l=panjang s=pendek r=rok q=rok pendek
const BOT={
 m:[['Hitam','#25222b','l'],['Jeans','#3f6395','l'],['Khaki','#c2a878','l'],['Pendek hitam','#25222b','s'],['Pendek jeans','#5b86b5','s'],['Cargo','#5f6f3e','l'],['Abu','#777f8c','l'],['Training merah','#c1121f','l'],['Cokelat','#6f4e37','l'],['Sarung','#1b6b57','r']],
 f:[['Jeans','#3f6395','l'],['Hitam','#25222b','l'],['Rok pink','#c96f8b','r'],['Rok mini','#25222b','q'],['Rok jeans','#4673a8','q'],['Kulot krem','#dcc9a3','l'],['Legging ungu','#5a3d7a','l'],['Rok plisket','#3f7d5c','r'],['Pendek putih','#eeeeee','s'],['Rok merah','#b23a48','q']]
};
// ruas anggota badan: garis tebal + garis tepi
const seg=(x1,y1,x2,y2,c,w)=>L(`M${x1} ${y1}L${x2} ${y2}`,INK,w+8)+L(`M${x1} ${y1}L${x2} ${y2}`,c,w);
const dot=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
const joint=(cls,x,y,inner)=>`<g class="j ${cls}" style="transform-origin:${x}px ${y}px">${inner}</g>`;
function charSVG(c,anim='idle'){
  const h=HAIR[c.g][c.hair],t=TOP[c.g][c.top],b=BOT[c.g][c.bot],[,col,type]=b;
  const leg=(x,side)=>{
    const lower=type==='l'?col:SKIN;
    return joint('leg'+side,x,212,seg(x,212,x,244,type==='r'||type==='q'?SKIN:col,18)+joint('knee'+side,x,244,seg(x,244,x,272,lower,type==='l'?18:13)+dot(x,244,type==='l'?9:6.5,type==='l'?col:SKIN)+P(`M${x-13} 270Q${x} 262 ${x+13} 270L${x+14} 284H${x-14}Z`,'#b9b4c4')+L(`M${x-13} 279H${x+13}`,INK,2)));
  };
  const arm=(sx,ex,hx,side)=>{
    const fore=t[3]?SKIN:t[1],w=t[3]?11:15;
    return joint('arm'+side,sx,163,seg(sx,163,ex,188,t[1],15)+joint('elbow'+side,ex,188,seg(ex,188,hx,212,fore,w)+dot(ex,188,w/2,fore)+C(hx,216,9,SKIN)));
  };
  const skirt=type==='r'?P('M74 206L64 262Q100 272 136 262L126 206Z',col):type==='q'?P('M74 206L64 240Q100 250 136 240L126 206Z',col):'';
  return `<svg class="chibi ${anim}" viewBox="-6 -8 212 298" aria-hidden="true">`
   +joint('body',100,285,
     joint('head',100,150,h[1])
     +leg(87,'L')+leg(113,'R')+skirt
     +P('M80 150Q100 144 120 150Q132 156 130 214Q100 222 70 214Q68 156 80 150Z',t[1])+t[2]
     +arm(75,62,58,'L')+arm(125,138,142,'R')
     +joint('head',100,150,C(34,104,13,SKIN)+C(166,104,13,SKIN)+E(100,90,66,62,SKIN)+FACE[c.face][1]+nose+h[2]))
   +'</svg>';
}
function chibi(c,anim){const d=document.createElement('div');d.className='who';d.innerHTML=charSVG(c,anim);return d}
const randomChar=(g=Math.random()<.5?'m':'f')=>({g,hair:Math.floor(Math.random()*10),face:Math.floor(Math.random()*10),top:Math.floor(Math.random()*10),bot:Math.floor(Math.random()*10)});
