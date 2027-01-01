// Voice chat (LiveKit). Aktif cuma di lobby, diskusi, dan voting.
const VOICE_PHASES=['lobby','forum','vote'];
let voiceWant=false,vRoom=null,vGen=0,micOn=true,speakers='',vBusy=false;
const vBar=el('div',null,'voice');vBar.hidden=true;document.body.append(vBar);

function loadLk(){
  if(window.LivekitClient)return Promise.resolve();
  return new Promise((ok,no)=>{const s=document.createElement('script');s.src=SERVER_URL+'/vendor/livekit-client.umd.js';s.onload=ok;s.onerror=()=>{s.remove();no(new Error('Gagal muat voice.'))};document.head.append(s)});
}
function stopVoice(){
  vGen++;vBusy=false;speakers='';
  if(vRoom){vRoom.disconnect();vRoom=null}
  document.querySelectorAll('audio.vc').forEach(a=>a.remove());
  vBar.hidden=true;document.body.classList.remove('hasvoice');
}
function syncVoice(){
  if(!S||!VOICE_PHASES.includes(S.phase)){stopVoice();return}
  vBar.hidden=false;document.body.classList.add('hasvoice');
  if(voiceWant&&!vRoom&&!vBusy)joinVoice();else drawVoice();
}
async function joinVoice(){
  const gen=++vGen;vBusy=true;drawVoice();
  try{
    await loadLk();
    const r=await new Promise(ok=>sock.emit('voice',{},ok));
    if(gen!==vGen)return;
    if(r.error)throw new Error(r.error);
    const L=window.LivekitClient,room=new L.Room();
    room.on(L.RoomEvent.TrackSubscribed,t=>{if(t.kind==='audio'){const a=t.attach();a.className='vc';document.body.append(a)}})
      .on(L.RoomEvent.TrackUnsubscribed,t=>t.detach().forEach(a=>a.remove()))
      .on(L.RoomEvent.ActiveSpeakersChanged,list=>{speakers=list.map(p=>p.name).join(', ');drawVoice()})
      .on(L.RoomEvent.AudioPlaybackStatusChanged,()=>drawVoice())
      .on(L.RoomEvent.Disconnected,()=>{if(vRoom===room){vRoom=null;voiceWant=false;drawVoice()}});
    await room.connect(r.url,r.token);
    if(gen!==vGen){room.disconnect();return}
    vRoom=room;
    if(meP().alive&&micOn){
      try{await room.localParticipant.setMicrophoneEnabled(true)}catch(e){micOn=false;alert('Mic ditolak. Izinin mic di browser lo.')}
    }
  }catch(e){
    if(gen!==vGen)return;
    voiceWant=false;alert(e.message||'Voice gagal nyambung.');
  }
  if(gen===vGen){vBusy=false;drawVoice()}
}
async function toggleMic(){
  micOn=!micOn;
  try{await vRoom.localParticipant.setMicrophoneEnabled(micOn)}catch(e){micOn=false;alert('Mic ditolak. Izinin mic di browser lo.')}
  drawVoice();
}
function drawVoice(){
  if(!S||vBar.hidden)return;
  if(!vRoom){
    const b=btn(vBusy?'Nyambungin...':'🎙 Gabung voice',()=>{voiceWant=true;micOn=true;joinVoice()},'');b.disabled=vBusy;
    vBar.replaceChildren(b);return;
  }
  const n=[];
  n.push(meP().alive?btn(micOn?'🎙 Mic nyala':'🔇 Mic mati',toggleMic,''):el('small','👂 Dengerin aja'));
  n.push(btn('✖',()=>{voiceWant=false;stopVoice();syncVoice()},''));
  if(!vRoom.canPlaybackAudio)n.push(btn('🔊 Aktifin suara',()=>vRoom.startAudio().then(drawVoice),''));
  if(speakers)n.push(el('small','🗣 '+speakers));
  vBar.replaceChildren(...n);
}
