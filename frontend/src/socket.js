import { io } from 'socket.io-client';

let _socket = null;

export function getSocket() {
  if (!_socket) {
    _socket = io('http://localhost:3001', {
      autoConnect: false,
      transports: ['websocket', 'polling'],
    });
  }
  if (!_socket.connected) {
    _socket.connect();
  }
  return _socket;
}

export function disconnectSocket() {
  if (_socket) {
    _socket.disconnect();
    _socket = null;
  }
}
