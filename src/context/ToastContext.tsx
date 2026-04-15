'use client';

import React, { createContext, useContext, useState, useCallback, useRef } from 'react';

interface ToastContextType {
  showToast: (message: string) => void;
}

const ToastContext = createContext<ToastContextType>({ showToast: () => {} });

export function useToast() {
  return useContext(ToastContext);
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [message, setMessage] = useState('');
  const [visible, setVisible] = useState(false);
  const timerRef = useRef<NodeJS.Timeout>(null);

  const showToast = useCallback((msg: string) => {
    if (timerRef.current) clearTimeout(timerRef.current);
    setMessage(msg);
    setVisible(true);
    timerRef.current = setTimeout(() => setVisible(false), 2000);
  }, []);

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div
        style={{
          position: 'fixed',
          bottom: 16,
          right: 16,
          background: 'var(--br)',
          color: 'white',
          padding: '8px 14px',
          borderRadius: 6,
          fontSize: 11,
          zIndex: 999,
          transform: visible ? 'translateY(0)' : 'translateY(50px)',
          opacity: visible ? 1 : 0,
          transition: 'all .25s',
        }}
      >
        {message}
      </div>
    </ToastContext.Provider>
  );
}
