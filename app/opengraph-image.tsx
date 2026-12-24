import { ImageResponse } from 'next/og'

export const runtime = 'edge'
export const alt = 'Authomotive. Get found. Guide buyers. Prove what works.'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

/**
 * Open Graph card from the official wordmark and approved brand line.
 */
export default function OgImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          backgroundColor: '#0A0D11',
          padding: '72px 80px',
        }}
      >
        <svg width="620" height="56" viewBox="0 0 1178 106" fill="none">
          <g transform="matrix(1 0 -.215 1 22 1)" fill-rule="evenodd">
            <g fill="#FF792F">
              <path d="M0 100 67 0H101L133 100H101L95 79 41 88 33 100ZM44 65H91L81 27 58 62Z" />
              <path d="M133 0H163V68L171 76H200L208 68V0H238V79L215 100H154L133 80ZM243 12L256 0H342V12L329 25H307V96L301 100H277V25H243ZM347 6L354 0H377V37H421V0H451V94L444 100H421V62H377V100H347ZM484 0H546L566 20V79L543 100H480L459 80V22ZM495 24L488 31V69L495 76H529L537 69V31L530 24Z" />
            </g>
            <path
              transform="translate(-17)"
              fill="#FFFFFF"
              d="M593 100V0H606L642 58 698 0H711V100H700V15L639 80 604 17V100ZM745 0H809L827 18V81L807 100H742L724 82V19ZM749 10L735 24V78L747 90H803L816 77V22L804 10ZM835 10L845 0H931L921 10H888V93L877 102V10ZM944 9L955 0V92L944 101ZM970 0H982L1018 81L1063 0H1076L1016 104ZM1087 0H1172L1162 10H1098V44H1156L1146 54H1098V90H1172L1162 100H1087Z"
            />
          </g>
        </svg>

        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: 22,
            maxWidth: 980,
          }}
        >
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: 8,
              fontSize: 56,
              fontWeight: 700,
              letterSpacing: '-0.03em',
              lineHeight: 1.08,
            }}
          >
            <div style={{ display: 'flex', color: '#8FBCF5' }}>Get found.</div>
            <div style={{ display: 'flex', color: '#C8B8FF' }}>Guide buyers.</div>
            <div style={{ display: 'flex', color: '#FFC982' }}>Prove what works.</div>
          </div>
          <div
            style={{
              display: 'flex',
              fontSize: 26,
              color: '#C7D3DF',
              lineHeight: 1.35,
              maxWidth: 820,
            }}
          >
            The managed authority and measurement framework for dealership websites.
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', width: '100%' }}>
          <div style={{ display: 'flex', height: 6, width: '42%', backgroundColor: '#FF792F' }} />
          <div style={{ display: 'flex', height: 6, width: '22%', backgroundColor: '#C9490C' }} />
          <div style={{ display: 'flex', height: 6, width: '16%', backgroundColor: '#FFFFFF' }} />
        </div>
      </div>
    ),
    { ...size },
  )
}
