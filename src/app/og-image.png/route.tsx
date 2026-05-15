import { ImageResponse } from 'next/og';

export const runtime = 'edge';
export const contentType = 'image/png';
export const size = { width: 1200, height: 630 };

export async function GET() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '1200px',
          height: '630px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          background: 'linear-gradient(135deg, #ffffff 0%, #f8fbff 44%, #edf4ff 100%)',
          fontFamily: 'system-ui, -apple-system, sans-serif',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        {/* Background grid pattern */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundImage:
              'linear-gradient(rgba(26,115,232,.10) 1px, transparent 1px), linear-gradient(90deg, rgba(26,115,232,.10) 1px, transparent 1px)',
            backgroundSize: '58px 58px',
          }}
        />

        {/* Blue glow top-left */}
        <div
          style={{
            position: 'absolute',
            top: '-80px',
            left: '-80px',
            width: '500px',
            height: '500px',
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(26,115,232,.18) 0%, transparent 70%)',
          }}
        />

        {/* Blue glow bottom-right */}
        <div
          style={{
            position: 'absolute',
            bottom: '-60px',
            right: '-60px',
            width: '400px',
            height: '400px',
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(66,133,244,.14) 0%, transparent 70%)',
          }}
        />

        {/* Content */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '24px',
            position: 'relative',
            zIndex: 1,
            padding: '0 80px',
            textAlign: 'center',
          }}
        >
          {/* Logo + name row */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div
              style={{
                width: '56px',
                height: '56px',
                borderRadius: '16px',
                background: 'conic-gradient(from 210deg, #4285f4, #34a853, #fbbc04, #ea4335, #8ab4f8, #4285f4)',
                boxShadow: '0 12px 32px rgba(66,133,244,.30)',
              }}
            />
            <span
              style={{
                fontSize: '28px',
                fontWeight: '600',
                color: '#344054',
                letterSpacing: '-0.03em',
              }}
            >
              GrowthScope AI
            </span>
          </div>

          {/* Badge */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '8px 20px',
              borderRadius: '999px',
              background: 'rgba(255,255,255,.80)',
              border: '1px solid rgba(26,115,232,.20)',
              fontSize: '16px',
              fontWeight: '600',
              color: '#355070',
            }}
          >
            ✦ AI Profit Doctor untuk UMKM Indonesia
          </div>

          {/* Headline */}
          <div
            style={{
              fontSize: '64px',
              fontWeight: '700',
              color: '#111827',
              lineHeight: '1.0',
              letterSpacing: '-0.06em',
              maxWidth: '900px',
            }}
          >
            Kamu rajin jualan.
            <br />
            <span style={{ color: '#1a73e8' }}>Tapi untungnya ke mana?</span>
          </div>

          {/* Subtext */}
          <div
            style={{
              fontSize: '22px',
              color: '#667085',
              lineHeight: '1.5',
              maxWidth: '700px',
            }}
          >
            Diagnosis profit, campaign readiness, dan action plan 7 hari — dalam hitungan menit.
          </div>

          {/* Stat chips */}
          <div style={{ display: 'flex', gap: '12px', marginTop: '8px' }}>
            {[
              { label: '✅ Profit Sehat', bg: '#eaf7ee', color: '#137333', border: 'rgba(22,163,74,.20)' },
              { label: '⚠️ Fix Before Launch', bg: '#fff7df', color: '#b06000', border: 'rgba(249,171,0,.25)' },
              { label: '🛑 Stop & Repair', bg: '#feecec', color: '#b91c1c', border: 'rgba(220,38,38,.20)' },
            ].map((chip) => (
              <div
                key={chip.label}
                style={{
                  padding: '10px 20px',
                  borderRadius: '999px',
                  background: chip.bg,
                  border: `1px solid ${chip.border}`,
                  fontSize: '16px',
                  fontWeight: '600',
                  color: chip.color,
                }}
              >
                {chip.label}
              </div>
            ))}
          </div>
        </div>
      </div>
    ),
    { ...size }
  );
}
