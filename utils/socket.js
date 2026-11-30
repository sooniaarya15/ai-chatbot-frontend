import { io } from 'socket.io-client';
import { API } from '@/services/api';

let socket = null;

export function getSocket() {
  const token = localStorage.getItem('token');
  if (!socket || socket.auth.token !== token) {
    if (socket) socket.disconnect();
    socket = io(API, { auth: { token } });
  }
  return socket;
}

export function closeSocket() {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
}