import React from 'react';
import type { ShotDef } from './story';

export const HudOverlay: React.FC<{ shot: ShotDef }> = ({ shot }) => {
  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        fontFamily: 'system-ui, -apple-system, sans-serif',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: '64px 48px 110px 48px',
      }}
    >
      {/* Top HUD Summary Card */}
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}>
        <div
          style={{
            background: 'rgba(255, 255, 255, 0.94)',
            borderRadius: 24,
            padding: '22px 34px',
            boxShadow: '0 12px 32px rgba(0,0,0,0.18)',
            border: '3px solid #2b2d42',
            width: '100%',
            maxWidth: 920,
            textAlign: 'center',
          }}
        >
          <div style={{ fontSize: 22, fontWeight: 700, letterSpacing: 1.5, color: '#5c677d' }}>
            {shot.hudTitle}
          </div>
          <div style={{ fontSize: 50, fontWeight: 900, color: '#1b263b', marginTop: 6 }}>
            {shot.hudMain}
          </div>
          <div style={{ fontSize: 26, fontWeight: 600, color: '#415a77', marginTop: 6 }}>
            {shot.hudSub}
          </div>
          <div style={{ fontSize: 18, color: '#778da9', marginTop: 8 }}>
            Ilustrasi, angka tiap daerah beda
          </div>
        </div>

        {/* Floating Status Badge */}
        {shot.badge && (
          <div
            style={{
              background: shot.badge.color,
              color: '#fff',
              fontSize: 28,
              fontWeight: 900,
              padding: '10px 28px',
              borderRadius: 999,
              border: '3px solid #1b263b',
              boxShadow: '0 6px 16px rgba(0,0,0,0.2)',
            }}
          >
            {shot.badge.text}
          </div>
        )}
      </div>

      {/* Bottom Subtitle */}
      <div style={{ display: 'flex', justifyContent: 'center' }}>
        <div
          style={{
            background: 'rgba(27, 38, 59, 0.88)',
            color: '#fff',
            fontSize: 34,
            fontWeight: 700,
            lineHeight: 1.35,
            padding: '18px 28px',
            borderRadius: 18,
            maxWidth: 940,
            textAlign: 'center',
            border: '2px solid rgba(255,255,255,0.2)',
          }}
        >
          {shot.subtitle}
        </div>
      </div>
    </div>
  );
};
