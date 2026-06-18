import { Server as HttpServer } from 'http';
import { Server as SocketServer } from 'socket.io';
import { verifyAccessToken } from '../utils/jwt';

export function initSocket(httpServer: HttpServer, clientUrl: string): SocketServer {
  const io = new SocketServer(httpServer, {
    cors: { origin: clientUrl, methods: ['GET', 'POST'], credentials: true },
  });

  io.use((socket, next) => {
    const token = socket.handshake.auth.token as string | undefined;
    if (!token) return next(new Error('Authentication required'));
    try {
      const payload = verifyAccessToken(token);
      socket.data.user = payload;
      next();
    } catch {
      next(new Error('Invalid token'));
    }
  });

  io.on('connection', (socket) => {
    socket.on('join:project', (projectId: string) => {
      socket.join(`project:${projectId}`);
    });
    socket.on('leave:project', (projectId: string) => {
      socket.leave(`project:${projectId}`);
    });
    socket.on('disconnect', () => {});
  });

  return io;
}
