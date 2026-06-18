'use client';

import { useEffect, useRef } from 'react';
import { io, Socket } from 'socket.io-client';
import { useAuthStore } from '@/store/auth';

let globalSocket: Socket | null = null;

export function useSocket(): Socket | null {
  const socketRef = useRef<Socket | null>(null);
  const accessToken = useAuthStore((s) => s.accessToken);

  useEffect(() => {
    if (!accessToken) return;

    if (!globalSocket || !globalSocket.connected) {
      globalSocket = io(process.env.NEXT_PUBLIC_SOCKET_URL!, {
        auth: { token: accessToken },
        transports: ['websocket'],
      });
    }
    socketRef.current = globalSocket;

    return () => {};
  }, [accessToken]);

  return socketRef.current;
}

export function useProjectRoom(projectId: string | undefined): void {
  const socket = useSocket();

  useEffect(() => {
    if (!socket || !projectId) return;
    socket.emit('join:project', projectId);
    return () => { socket.emit('leave:project', projectId); };
  }, [socket, projectId]);
}
