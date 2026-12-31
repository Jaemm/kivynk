import { ImageResponse } from 'next/og';

export const alt = 'Kivynk - K-pop calendar';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function OpenGraphImage() {
  return new ImageResponse(
    <div style={{ background: '#f5f5f7', color: '#171719', display: 'flex', flexDirection: 'column', height: '100%', justifyContent: 'center', padding: '72px 88px', width: '100%' }}>
      <div style={{ alignItems: 'center', display: 'flex', gap: 28 }}>
        <div style={{ alignItems: 'center', background: '#171719', borderRadius: 88, display: 'flex', height: 176, justifyContent: 'center', position: 'relative', width: 176 }}>
          <div style={{ border: '2px solid #3a3a3e', borderRadius: 88, height: 144, position: 'absolute', width: 144 }} />
          <div style={{ border: '2px solid #303034', borderRadius: 88, height: 108, position: 'absolute', width: 108 }} />
          <div style={{ alignItems: 'center', background: '#ff2d55', borderRadius: 88, display: 'flex', height: 80, justifyContent: 'center', width: 80 }}>
            <div style={{ background: '#171719', borderRadius: 88, height: 16, width: 16 }} />
          </div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div style={{ fontSize: 76, fontWeight: 800, letterSpacing: -4 }}>Kivynk</div>
          <div style={{ color: '#6e6e73', fontSize: 30, marginTop: 8 }}>K-pop calendar</div>
        </div>
      </div>
      <div style={{ color: '#6e6e73', fontSize: 28, marginTop: 64 }}>Track every K-pop moment in one place.</div>
      <div style={{ background: '#ff2d55', borderRadius: 8, height: 8, marginTop: 28, width: 120 }} />
    </div>,
    { ...size },
  );
}
