'use client';

import React, { useState, useRef, useEffect } from 'react';
import { SendIcon } from '@/components/icons/Icons';
import { ChatMessage } from '@/config/types';

export function ChatMessageBubble({ msg }: { msg: ChatMessage }) {
  if (msg.type === 'system') {
    return <div style={{ textAlign: 'center', fontSize: 8, color: 'var(--t3)', margin: '6px 0' }}>{msg.text}</div>;
  }

  const isOut = msg.type === 'outgoing';
  return (
    <div style={{
      maxWidth: '78%', padding: '6px 10px', marginBottom: 4,
      fontSize: 11, lineHeight: 1.4,
      borderRadius: isOut ? '8px 2px 8px 8px' : '2px 8px 8px 8px',
      background: isOut ? 'var(--al)' : 'var(--w)',
      ...(isOut
        ? { marginLeft: 'auto' }
        : { border: '1px solid var(--b2)', marginRight: 'auto' }
      ),
    }}>
      {msg.sender && (
        <div style={{ fontSize: msg.senderEntity ? 9 : 8, color: msg.senderColor || 'var(--a)', marginBottom: msg.senderEntity ? 2 : 1 }}>
          {msg.sender}{msg.senderEntity ? ` · ${msg.senderEntity}` : ''}
        </div>
      )}
      <div style={{ whiteSpace: 'pre-line' }}>{msg.text}</div>
      {msg.attachment && (
        <div style={{
          marginTop: 3, padding: 3, background: 'var(--bg)', borderRadius: 4, fontSize: 8,
        }}>PDF · {msg.attachment}</div>
      )}
      {msg.time && <div style={{ fontSize: 7, color: 'var(--t3)', marginTop: 2 }}>{msg.time}</div>}
    </div>
  );
}

export function ChatArea({
  headerLeft,
  headerRight,
  messages: initialMessages,
  placeholder = 'Message...',
  readOnly = false,
  footerContent,
}: {
  headerLeft: React.ReactNode;
  headerRight?: React.ReactNode;
  messages: ChatMessage[];
  placeholder?: string;
  readOnly?: boolean;
  footerContent?: React.ReactNode;
}) {
  const [messages, setMessages] = useState(initialMessages);
  const bodyRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (bodyRef.current) bodyRef.current.scrollTop = bodyRef.current.scrollHeight;
  }, [messages]);

  const send = (text: string) => {
    setMessages(prev => [...prev, {
      id: `msg-${Date.now()}`, text, time: 'Just now', type: 'outgoing',
    }]);
  };

  return (
    <div style={{
      display: 'flex', flexDirection: 'column', height: '100%',
    }}>
      <div style={{
        padding: '6px 10px', background: 'var(--w)', borderBottom: '1px solid var(--b)',
        display: 'flex', alignItems: 'center', gap: 6,
      }}>
        {headerLeft}
        {headerRight && <div style={{ marginLeft: 'auto' }}>{headerRight}</div>}
      </div>
      <div ref={bodyRef} style={{ flex: 1, overflowY: 'auto', padding: 10 }}>
        {messages.map(m => <ChatMessageBubble key={m.id} msg={m} />)}
      </div>
      <div style={{ padding: '6px 10px', background: 'var(--w)', borderTop: '1px solid var(--b)' }}>
        {footerContent || (readOnly ? (
          <div style={{ textAlign: 'center', fontSize: 10, color: 'var(--t3)', padding: 2 }}>
            You are viewing this channel in read-only mode
          </div>
        ) : (
          <ChatInput placeholder={placeholder} onSend={send} />
        ))}
      </div>
    </div>
  );
}

export function ChatInput({ placeholder, onSend }: { placeholder: string; onSend: (text: string) => void }) {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleSend = () => {
    if (inputRef.current && inputRef.current.value.trim()) {
      onSend(inputRef.current.value.trim());
      inputRef.current.value = '';
    }
  };

  return (
    <div style={{ display: 'flex', gap: 4 }}>
      <input
        ref={inputRef}
        placeholder={placeholder}
        onKeyDown={e => { if (e.key === 'Enter') handleSend(); }}
        style={{
          flex: 1, height: 28, border: '1px solid var(--b2)', borderRadius: 14,
          padding: '0 10px', fontSize: 11, fontFamily: 'inherit', outline: 'none',
        }}
      />
      <div onClick={handleSend} style={{
        width: 28, height: 28, borderRadius: '50%', background: 'var(--a)',
        border: 'none', cursor: 'pointer', display: 'flex',
        alignItems: 'center', justifyContent: 'center', flexShrink: 0,
      }}>
        <SendIcon />
      </div>
    </div>
  );
}
