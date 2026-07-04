import { io } from 'socket.io-client';

// one shared connection for the whole app, created lazily on first import
const socket = io(import.meta.env.VITE_SOCKET_URL, {
  autoConnect: false, // we connect manually once the user is authenticated
});

export default socket;