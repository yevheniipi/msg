'use client';

import React, { createContext, useContext, useState, useCallback } from 'react';

interface OverlayState {
  visible: boolean;
  title: string;
  subtitle: string;
  phase: 'loading' | 'done';
  onComplete?: () => void;
}

interface OverlayContextType {
  showOverlay: (title: string, subtitle: string, onComplete: () => void) => void;
}

const OverlayContext = createContext<OverlayContextType>({ showOverlay: () => {} });

export function useOverlay() {
  return useContext(OverlayContext);
}

export function OverlayProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<OverlayState>({
    visible: false, title: '', subtitle: '', phase: 'loading',
  });

  const showOverlay = useCallback((title: string, subtitle: string, onComplete: () => void) => {
    setState({ visible: true, title, subtitle, phase: 'loading', onComplete });
    setTimeout(() => {
      setState(prev => ({ ...prev, phase: 'done' }));
    }, 1200);
  }, []);

  const handleComplete = () => {
    setState(prev => ({ ...prev, visible: false }));
    state.onComplete?.();
  };

  if (!state.visible) return <>{children}</>;

  return (
    <>
      {children}
      <div style={{
        position: 'fixed', inset: 0, background: 'rgba(0,0,0,.4)',
        display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 200,
      }}>
        <div style={{
          background: 'var(--w)', borderRadius: 14, padding: 24,
          textAlign: 'center', width: 320,
        }}>
          {state.phase === 'loading' ? (
            <>
              <div style={{
                width: 28, height: 28, border: '3px solid var(--b2)',
                borderTopColor: 'var(--a)', borderRadius: '50%',
                animation: 'spin .7s linear infinite', margin: '0 auto 10px',
              }} />
              <h3 style={{ fontSize: 14 }}>{state.title}</h3>
              <p style={{ fontSize: 11, color: 'var(--t2)' }}>{state.subtitle}</p>
            </>
          ) : (
            <>
              <div style={{
                width: 40, height: 40, borderRadius: '50%', background: 'var(--gl)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                margin: '0 auto 10px', fontSize: 20, color: 'var(--g)',
              }}>✓</div>
              <h3 style={{ fontSize: 14 }}>Done!</h3>
              <p style={{ fontSize: 11, color: 'var(--t2)' }}>Invites sent successfully</p>
              <button onClick={handleComplete} style={{
                marginTop: 8, height: 28, padding: '0 10px', borderRadius: 6,
                fontSize: 10, fontWeight: 500, cursor: 'pointer', fontFamily: 'inherit',
                background: 'var(--a)', color: 'white', border: '1px solid var(--a)',
              }}>Open →</button>
            </>
          )}
        </div>
      </div>
    </>
  );
}
