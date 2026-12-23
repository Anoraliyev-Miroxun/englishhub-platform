import { io } from 'socket.io-client';
import { getToken } from './api.js';

let socket = null;
export function connectSocket() {
  if (socket?.connected || !getToken()) return socket;
  socket?.disconnect();
  socket = io({ auth: { token: getToken() }, transports: ['websocket', 'polling'] });
  return socket;
}
export const getSocket = () => socket || connectSocket();
export function disconnectSocket() {
  socket?.disconnect();
  socket = null;
}
