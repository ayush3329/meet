import { useState, useEffect, useRef } from 'react';
import { IoSend } from 'react-icons/io5';
import type { Socket } from 'socket.io-client';
import { nanoid } from 'nanoid';

export type ChatMessage = {
  id: string;
  text: string;
  username: string;
  socketId: string;
};

type SidebarType = 'none' | 'chat' | 'tasks' | 'transcription';

type ChatProps = {
  toggleSidebar: (type: SidebarType) => void;
  chatSection: boolean;
  socketRef: React.RefObject<Socket | null>;
  username?: string;
};

const Chat = ({ toggleSidebar, chatSection, socketRef }: ChatProps) => {
  const [inputMessage, setInputMessage] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [mySocketId, setMySocketId] = useState<string | null>(null);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const socket = socketRef.current;
    if (!socket) {
      queueMicrotask(() => setMySocketId(null));
      return;
    }
    const updateMySocketId = () => setMySocketId(socketRef.current?.id ?? null);
    queueMicrotask(updateMySocketId);
    socket.on('connect', updateMySocketId);
    return () => {
      socket.off('connect', updateMySocketId);
    };
  }, [socketRef]);

  useEffect(() => {
    const socket = socketRef.current;
    if (!socket) return;

    const onChatMessage = (payload: { text: string; username: string; socketId: string }) => {
      setMessages((prev) => [
        ...prev,
        { id: nanoid(), text: payload.text, username: payload.username, socketId: payload.socketId },
      ]);
    };

    socket.on('chat-message', onChatMessage);
    return () => {
      socket.off('chat-message', onChatMessage);
    };
  }, [socketRef]);

  useEffect(() => {
    if (listRef.current) listRef.current.scrollTop = listRef.current.scrollHeight;
  }, [messages]);

  const sendMessage = () => {
    const text = inputMessage.trim();
    if (!text || !socketRef.current) return;
    socketRef.current.emit('chat-message', { text });
    setInputMessage('');
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <div className="sidebar-panel" style={{ width: chatSection ? '20%' : '0px', opacity: 1, border: chatSection ? '1px solid #e0e0e0' : '' }}>
      {chatSection && (
        <>
          <div className="sidebar-header">
            <h5>In-call messages</h5>
            <button className="btn btn-light px-1 py-0" onClick={() => toggleSidebar('none')}>
              <i className="bi bi-x-lg"></i>
            </button>
          </div>

          <div className="sidebar-content" id="chat_list" ref={listRef} style={{ overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '8px', padding: '8px' }}>
            {messages.length === 0 && (
              <p className="text-muted small mb-0">No messages yet. Say hello!</p>
            )}
            {messages.map((msg) => {
              const isOwn = msg.socketId === mySocketId;
              return (
                <div
                  key={msg.id}
                  style={{
                    alignSelf: isOwn ? 'flex-end' : 'flex-start',
                    maxWidth: '90%',
                    padding: '6px 10px',
                    borderRadius: '12px',
                    backgroundColor: isOwn ? '#0d6efd' : '#e9ecef',
                    color: isOwn ? '#fff' : '#212529',
                  }}
                >
                  <div className="small fw-semibold" style={{ marginBottom: 2 }}>{isOwn ? 'You' : msg.username}</div>
                  <div className="small">{msg.text}</div>
                </div>
              );
            })}
          </div>

          <div className="input_section border rounded-5 input-group gap-2">
            <input
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              onKeyDown={handleKeyDown}
              type="text"
              className="form-control py-1 rounded-5"
              id="chat_input"
              placeholder="Type a message..."
            />
            <button className="btn btn-light rounded-5" type="button" onClick={sendMessage} aria-label="Send">
              <IoSend size={22} />
            </button>
          </div>
        </>
      )}
    </div>
  );
};

export default Chat;
