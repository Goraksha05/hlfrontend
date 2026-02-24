import { io } from 'socket.io-client';

const socket = io('http://localhost:5000', {
  withCredentials: true,
  transports: ['websocket'] // ✅ Ensures socket avoids long polling
});

export default socket;
