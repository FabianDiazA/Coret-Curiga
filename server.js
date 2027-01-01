const path = require('path');
const http = require('http');
const express = require('express');
const { Server } = require('socket.io');
const setupGame = require('./game');

const app = express();
const server = http.createServer(app);
// CLIENT_ORIGIN hanya diisi kalau frontend ditaruh di domain lain (misalnya Netlify)
const io = new Server(server, { maxHttpBufferSize: 1e6, cors: process.env.CLIENT_ORIGIN ? { origin: process.env.CLIENT_ORIGIN.split(',') } : undefined });
app.use(express.static(path.join(__dirname, '..', 'client')));
app.use('/vendor', express.static(path.dirname(require.resolve('livekit-client'))));
app.get('/health', (req, res) => res.send('ok'));
setupGame(io);
const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log('Coret Curiga jalan di port ' + PORT));
