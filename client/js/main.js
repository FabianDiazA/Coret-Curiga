setup();
// PWA: cuma aktif kalau dibuka lewat http/https
if('serviceWorker' in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('sw.js');
// buka dari link undangan: langsung ke halaman online
if(new URLSearchParams(location.search).get('room'))onlineStart();
