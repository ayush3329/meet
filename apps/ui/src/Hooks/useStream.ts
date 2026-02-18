import { useEffect, useRef, useState, useCallback } from 'react';
import io, { type Socket } from 'socket.io-client';

const useStream = (url: string) => {
  const socketRef = useRef<Socket | null>(null);
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    if (!url) return;
    const socketIo = io(url, {
      transports: ['websocket'],
      reconnectionAttempts: 5,
    });

    socketRef.current = socketIo;

    socketIo.on('connect', () => {
      setIsConnected(true);
    });

    socketIo.on('disconnect', () => {
      setIsConnected(false);
    });

    socketIo.on('connect_error', (err) => {
      console.error('Socket Connection Error:', err);
    });

    return () => {
      socketIo.disconnect();
      socketRef.current = null;
    };
  }, [url]);

  const emit = useCallback((eventName: string, data?: unknown) => {
    const s = socketRef.current;
    if (s?.connected) {
      s.emit(eventName, data);
    } else {
      console.warn(`Cannot emit "${eventName}": Socket not connected.`);
    }
  }, []);

  const on = useCallback((eventName: string, callback: (...args: unknown[]) => void) => {
    const s = socketRef.current;
    if (s) {
      s.on(eventName, callback);
      return () => {
        if (socketRef.current) socketRef.current.off(eventName, callback);
      };
    }
  }, []);

  return { socket: socketRef.current, isConnected, emit, on };
};

export default useStream;
