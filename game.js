// Semua aturan online dipegang di sini. Client cuma ngirim aksi dan nampilin hasil.
const crypto = require('crypto');
const { AccessToken, RoomServiceClient } = require('livekit-server-sdk');
const { PAIRS, DURATION } = require('../client/js/data.js');

const SCALE = Number(process.env.TIME_SCALE) || 1; // buat tes otomatis
const sec = s => s * 1000 * SCALE;
const rnd = n => crypto.randomInt(n);
const shuffle = a => { for (let k = a.length - 1; k > 0; k--) { const j = rnd(k + 1); [a[k], a[j]] = [a[j], a[k]]; } return a; };
const clean = (s, max) => String(s ?? '').replace(/\s+/g, ' ').trim().slice(0, max);
const norm = s => s.toLowerCase().replace(/[^a-z0-9]/g, '');
const hint = s => s.split(' ').map(w => w[0] + '_'.repeat(w.length - 1)).join(' ');
const int = (v, max) => (Number.isInteger(v) && v >= 0 && v < max ? v : 0);
const accs = a => (Array.isArray(a) ? [...new Set(a)].filter(k => Number.isInteger(k) && k >= 0 && k < 30).slice(0, 3) : []);
const cleanChar = c => ({ c: int(c?.c, 10), f: int(c?.f, 10), a: accs(c?.a) });
const okImg = s => typeof s === 'string' && s.length < 400000 && /^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(s);
const BLANK = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==';
const maxImp = (n, mw) => Math.max(1, Math.floor((n - 1) / 2) - (mw ? 1 : 0));

// voice chat cuma boleh di fase ini
const VOICE = ['lobby', 'forum', 'vote'];
const { LIVEKIT_URL, LIVEKIT_API_KEY, LIVEKIT_API_SECRET } = process.env;
const lk = LIVEKIT_URL && LIVEKIT_API_KEY && LIVEKIT_API_SECRET ? new RoomServiceClient(LIVEKIT_URL.replace(/^ws/, 'http'), LIVEKIT_API_KEY, LIVEKIT_API_SECRET) : null;

module.exports = io => {
  const rooms = new Map();

  const alive = r => r.players.filter(p => p.alive);
  const active = r => alive(r).filter(p => p.connected);
  const bad = p => p.role !== 'crew';
  const find = (r, id) => r.players.find(p => p.id === id);

  // kalimat yang muncul di layar pemain ini
  const sentence = (r, p) => (p.role === 'mw' ? hint(r.prompt) : p.role === 'imp' ? r.fake : r.prompt);
  function view(r, me) {
    const showImg = ['gallery', 'forum', 'vote'].includes(r.phase);
    return {
      code: r.code, you: me.id, hostId: r.hostId, phase: r.phase, round: r.round, settings: r.settings,
      left: r.deadline ? Math.max(0, r.deadline - Date.now()) : 0,
      players: r.players.map(p => ({
        id: p.id, name: p.name, char: p.char, alive: p.alive, diedRound: p.diedRound || 0, connected: p.connected, ready: p.ready,
        done: p.done, agree: r.agree.has(p.id), voted: p.id in r.ballots,
        role: r.phase === 'end' ? p.role : undefined,
      })),
      // crew dan impostor menerima bentuk data yang sama, jadi gak bisa dibedain
      secret: r.phase === 'draw' && me.alive ? { mw: me.role === 'mw', text: sentence(r, me) } : null,
      images: showImg || r.phase === 'result' || r.phase === 'guess' || r.phase === 'end' ? Object.fromEntries(r.players.filter(p => p.img).map(p => [p.id, p.img])) : null,
      myImg: r.phase === 'draw' ? me.draft : null,
      // CCTV: cuma yang udah mati yang dapet POV pemain hidup
      watch: r.phase === 'draw' && !me.alive ? Object.fromEntries(alive(r).map(p => [p.id, { mw: p.role === 'mw', text: sentence(r, p), img: p.live || null, color: p.color || '#222222' }])) : null,
      watched: r.phase === 'draw' && me.alive && r.players.some(p => !p.alive && p.connected),
      result: ['guess', 'result', 'end'].includes(r.phase) && r.result
        ? { ...r.result, prompt: r.phase === 'guess' ? null : r.prompt, hint: r.phase === 'guess' && me.id === r.result.out ? hint(r.prompt) : null }
        : null,
      chat: r.phase === 'forum' ? r.chat : null,
    };
  }
  // images cuma dikirim sekali per pindah fase supaya hemat kuota
  function push(r, full) {
    for (const p of r.players) if (p.socket && p.connected) {
      const v = view(r, p);
      const key = p.socket.id + ':' + r.phase + ':' + r.round;
      if (!full && p.sentImg === key) v.images = null;
      else if (v.images) p.sentImg = key;
      p.socket.emit('state', v);
    }
  }
  function phase(r, name, seconds, onEnd) {
    clearTimeout(r.timer);
    // keluar dari fase voice: tutup room suaranya dari server
    if (lk && VOICE.includes(r.phase) && !VOICE.includes(name)) lk.deleteRoom('coret-' + r.code).catch(() => {});
    r.phase = name;
    r.deadline = seconds ? Date.now() + sec(seconds) : 0;
    if (seconds) r.timer = setTimeout(() => { onEnd(); }, sec(seconds));
    push(r);
  }

  function startGame(r) {
    r.players = r.players.filter(p => p.connected);
    const n = r.players.length;
    const mw = r.settings.mw && n >= 5;
    const imps = Math.min(r.settings.imp, maxImp(n, mw));
    r.players.forEach(p => Object.assign(p, { role: 'crew', alive: true, ready: false, diedRound: 0 }));
    const deck = shuffle(r.players.slice());
    for (let k = 0; k < imps; k++) deck[k].role = 'imp';
    if (mw) deck[imps].role = 'mw';
    r.round = 0;
    newRound(r);
  }
  function newRound(r) {
    r.round++;
    if (r.used.length === PAIRS.length) r.used = [];
    const left = PAIRS.map((_, k) => k).filter(k => !r.used.includes(k));
    const id = left[rnd(left.length)];
    r.used.push(id);
    [r.prompt, r.fake] = PAIRS[id];
    r.result = null; r.ballots = {}; r.agree.clear(); r.chat = [];
    r.players.forEach(p => Object.assign(p, { done: false, img: null, draft: null, live: null, color: null }));
    // +2 detik supaya kiriman terakhir dari HP sempat masuk
    phase(r, 'draw', DURATION + 2, () => toGallery(r));
  }
  function toGallery(r) {
    alive(r).forEach(p => { p.img = p.draft || BLANK; p.done = true; });
    phase(r, 'gallery', 4 + alive(r).length * 0.5, () => toForum(r));
  }
  const toForum = r => phase(r, 'forum', r.settings.talk * 60, () => toVote(r));
  const toVote = r => { r.agree.clear(); phase(r, 'vote', 30, () => countVotes(r)); };

  function winner(r) {
    const a = alive(r), b = a.filter(bad).length;
    if (!b) return 'crew';
    return b >= a.length - b || a.length <= 3 ? 'bad' : null;
  }
  function countVotes(r) {
    const tally = {};
    for (const p of alive(r)) { const c = r.ballots[p.id] || 'skip'; tally[c] = (tally[c] || 0) + 1; }
    const max = Math.max(0, ...alive(r).map(p => tally[p.id] || 0));
    const top = alive(r).filter(p => (tally[p.id] || 0) === max);
    const skipped = (tally.skip || 0) >= max;
    const out = !skipped && top.length === 1 ? top[0] : null;
    if (out) { out.alive = false; out.diedRound = r.round; }
    r.result = { tally, out: out && out.id, outRole: out && out.role, skipped, winner: null, guess: null };
    if (out && out.role === 'mw') return phase(r, 'guess', 30, () => guess(r, ''));
    finishRound(r);
  }
  function guess(r, text) {
    r.result.guess = text;
    if (text && norm(text) === norm(r.prompt)) { r.result.winner = 'mw'; return phase(r, 'end'); }
    finishRound(r);
  }
  function finishRound(r) {
    r.result.winner = winner(r);
    if (r.result.winner) return phase(r, 'end');
    phase(r, 'result', 25, () => newRound(r));
  }

  // cek apakah semua yang masih nyambung sudah beraksi
  function progress(r) {
    const a = active(r);
    if (!a.length) return;
    if (r.phase === 'draw' && a.every(p => p.done)) return toGallery(r);
    if (r.phase === 'forum' && a.every(p => r.agree.has(p.id))) return toVote(r);
    if (r.phase === 'vote' && a.every(p => p.id in r.ballots)) return countVotes(r);
  }
  function passHost(r) {
    const h = find(r, r.hostId);
    if (!h || !h.connected) { const next = r.players.find(p => p.connected); if (next) r.hostId = next.id; }
  }
  function sweep(r) {
    clearTimeout(r.idle);
    if (!r.players.some(p => p.connected)) r.idle = setTimeout(() => { clearTimeout(r.timer); rooms.delete(r.code); }, 5 * 60 * 1000);
  }
  function drop(r, p, leave) {
    p.connected = false;
    p.socket = null;
    if (r.phase === 'lobby') {
      const remove = () => { if (!p.connected) { r.players = r.players.filter(x => x !== p); passHost(r); push(r); sweep(r); } };
      if (leave) remove(); else setTimeout(remove, 30000);
    } else if (leave) p.token = null;
    passHost(r); sweep(r); push(r); progress(r);
  }

  io.on('connection', socket => {
    let room = null, me = null, lastChat = 0, lastLive = 0;
    const attach = (r, p, ack) => {
      room = r; me = p; p.socket = socket; p.connected = true; p.sentImg = null;
      clearTimeout(r.idle); passHost(r);
      ack({ code: r.code, token: p.token });
      push(r);
    };
    const leaveCurrent = () => { if (room && me && me.socket === socket) drop(room, me, true); room = me = null; };
    const newPlayer = d => ({ id: crypto.randomUUID().slice(0, 8), token: crypto.randomUUID(), name: clean(d.name, 14) || 'Anonim', char: cleanChar(d.char), alive: true, ready: false, done: false });
    const on = (ev, fn) => socket.on(ev, (d, ack) => {
      try { fn(d && typeof d === 'object' ? d : {}, typeof ack === 'function' ? ack : () => {}); } catch (e) { console.error(ev, e); }
    });

    on('create', (d, ack) => {
      if (rooms.size >= 500) return ack({ error: 'Server penuh.' });
      leaveCurrent();
      let code;
      do code = Array.from({ length: 5 }, () => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[rnd(32)]).join(''); while (rooms.has(code));
      const p = newPlayer(d);
      const r = { code, players: [p], hostId: p.id, phase: 'lobby', round: 0, used: [], agree: new Set(), ballots: {}, chat: [], settings: { imp: 1, mw: false, talk: 3 } };
      rooms.set(code, r);
      attach(r, p, ack);
    });
    on('join', (d, ack) => {
      const r = rooms.get(clean(d.code, 6).toUpperCase());
      if (!r) return ack({ error: 'Lobby gak ketemu.' });
      if (r.phase !== 'lobby') return ack({ error: 'Game udah jalan. Tunggu kelar.' });
      if (r.players.length >= 10) return ack({ error: 'Lobby penuh.' });
      leaveCurrent();
      const p = newPlayer(d);
      while (r.players.some(x => x.name === p.name)) p.name = p.name.slice(0, 12) + rnd(9);
      r.players.push(p);
      attach(r, p, ack);
    });
    on('resume', (d, ack) => {
      const r = rooms.get(String(d.code || ''));
      const p = r && d.token && r.players.find(x => x.token === d.token);
      if (!p) return ack({ error: 'Sesi udah hangus.' });
      if (p.socket && p.socket !== socket) p.socket.emit('kicked');
      attach(r, p, ack);
    });
    on('leave', () => leaveCurrent());
    socket.on('disconnect', () => { if (room && me && me.socket === socket) drop(room, me, false); });

    const inPhase = name => room && me && me.socket === socket && room.phase === name;
    const isHost = () => room && me && room.hostId === me.id;

    on('voice', async (d, ack) => {
      if (!room || !me || me.socket !== socket || !VOICE.includes(room.phase)) return ack({ error: 'Voice lagi dimatiin.' });
      if (!lk) return ack({ error: 'Voice belum disetel di server.' });
      try {
        const at = new AccessToken(LIVEKIT_API_KEY, LIVEKIT_API_SECRET, { identity: me.id, name: me.name, ttl: '10m' });
        // yang udah ketembak cuma bisa dengerin
        at.addGrant({ roomJoin: true, room: 'coret-' + room.code, canPublish: me.alive, canSubscribe: true, canPublishData: false });
        const token = await at.toJwt();
        ack({ url: LIVEKIT_URL, token });
      } catch (e) { console.error('voice', e); ack({ error: 'Voice gagal.' }); }
    });
    on('ready', d => { if (inPhase('lobby')) { me.ready = !!d.v; push(room); } });
    on('settings', d => {
      if (!inPhase('lobby') || !isHost()) return;
      const n = room.players.length, s = room.settings;
      if (typeof d.mw === 'boolean') s.mw = d.mw;
      if (n < 5) s.mw = false;
      if (Number.isInteger(d.imp)) s.imp = d.imp;
      s.imp = Math.max(1, Math.min(s.imp, maxImp(n, s.mw)));
      if ([1, 2, 3].includes(d.talk)) s.talk = d.talk;
      push(room);
    });
    on('start', (d, ack) => {
      if (!inPhase('lobby') || !isHost()) return;
      if (room.players.filter(p => p.connected).length < 3) return ack({ error: 'Minimal 3 orang.' });
      startGame(room);
    });
    on('draft', d => { if (inPhase('draw') && me.alive && okImg(d.img)) me.draft = d.img; });
    on('live', d => {
      if (!inPhase('draw') || !me.alive || !okImg(d.img) || Date.now() - lastLive < 300) return;
      lastLive = Date.now();
      me.live = d.img;
      me.color = /^(#[0-9a-f]{6}|hapus)$/.test(d.color) ? d.color : '#222222';
      for (const p of room.players) if (!p.alive && p.socket) p.socket.emit('cctv', { id: me.id, img: me.live, color: me.color });
    });
    on('done', d => {
      if (!inPhase('draw') || !me.alive) return;
      if (okImg(d.img)) me.draft = d.img;
      me.done = true; push(room); progress(room);
    });
    on('undone', () => { if (inPhase('draw') && me.alive) { me.done = false; push(room); } });
    on('peek', (d, ack) => {
      if (!inPhase('draw') || !me.alive || me.role !== 'mw') return ack({ list: [] });
      ack({ list: alive(room).filter(p => p !== me && p.draft).map(p => ({ id: p.id, img: p.draft })) });
    });
    on('chat', d => {
      const text = clean(d.text, 80);
      if (!inPhase('forum') || !me.alive || !text || Date.now() - lastChat < 500) return;
      lastChat = Date.now();
      const msg = { id: me.id, name: me.name, text };
      room.chat.push(msg);
      if (room.chat.length > 50) room.chat.shift();
      for (const p of room.players) if (p.socket) p.socket.emit('chat', msg);
    });
    on('agree', () => { if (inPhase('forum') && me.alive) { room.agree.add(me.id); push(room); progress(room); } });
    on('vote', d => {
      if (!inPhase('vote') || !me.alive || me.id in room.ballots) return;
      const target = find(room, d.target);
      if (d.target !== 'skip' && !(target && target.alive && target !== me)) return;
      room.ballots[me.id] = d.target; push(room); progress(room);
    });
    on('guess', d => { if (inPhase('guess') && me.id === room.result.out) guess(room, clean(d.text, 60)); });
    on('next', () => { if (inPhase('result') && isHost()) newRound(room); });
    on('lobby', () => {
      if (!inPhase('end') || !isHost()) return;
      room.players = room.players.filter(p => p.connected);
      room.players.forEach(p => Object.assign(p, { alive: true, ready: false, done: false, img: null, draft: null, diedRound: 0 }));
      phase(room, 'lobby');
    });
  });
};
