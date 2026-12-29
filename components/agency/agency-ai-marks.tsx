const platforms = [
  {
    id: 'chatgpt',
    name: 'ChatGPT',
    signatureName: 'ChatGPT',
    src: '/brand-marks/ai/openai.svg',
  },
  {
    id: 'gemini',
    name: 'Google Gemini',
    signatureName: 'Gemini',
    src: '/brand-marks/ai/gemini-color.svg',
  },
  {
    id: 'overviews',
    name: 'Google AI Overviews',
    signatureName: 'AI Overviews',
    src: '/brand-marks/ai/google-color.svg',
    lockup: 'AI Overviews',
  },
  {
    id: 'perplexity',
    name: 'Perplexity',
    signatureName: 'Perplexity',
    src: '/brand-marks/ai/perplexity-color.svg',
  },
  {
    id: 'copilot',
    name: 'Microsoft Copilot',
    signatureName: 'Copilot',
    src: '/brand-marks/ai/copilot-color.svg',
  },
  {
    id: 'claude',
    name: 'Claude',
    signatureName: 'Claude',
    src: '/brand-marks/ai/claude-color.svg',
  },
  {
    id: 'grok',
    name: 'Grok',
    signatureName: 'Grok',
    src: '/brand-marks/ai/grok.svg',
  },
] as const

export function AgencyAiMarks({
  className,
  decorative = false,
  signature = false,
}: {
  className?: string
  decorative?: boolean
  signature?: boolean
}) {
  if (signature) {
    return (
      <ul
        className={`agency-intro-discovery-list${className ? ` ${className}` : ''}`}
        aria-label="AI discovery platforms"
      >
        {platforms.map((platform) => (
          <li key={platform.id} data-platform={platform.id}>
            <img src={platform.src} alt="" width={28} height={28} />
            {'lockup' in platform ? (
              <>
                <span className="agency-intro-discovery-lockup" aria-hidden="true">
                  {platform.lockup}
                </span>
                <span className="sr-only">{platform.name}</span>
              </>
            ) : (
              <span>{platform.signatureName}</span>
            )}
          </li>
        ))}
      </ul>
    )
  }

  return (
    <ul
      className={`agency-intro-ai${className ? ` ${className}` : ''}`}
      aria-label={decorative ? undefined : 'AI discovery platforms'}
      aria-hidden={decorative || undefined}
    >
      {platforms.map((platform) => (
        <li key={platform.id}>
          <span
            className="agency-intro-ai-mark"
            data-platform={platform.id}
            tabIndex={decorative ? undefined : 0}
            title={decorative ? undefined : platform.name}
          >
            <img src={platform.src} alt="" width={25} height={25} />
            {'lockup' in platform ? (
              <span className="agency-intro-ai-lockup">{platform.lockup}</span>
            ) : null}
            {decorative ? null : <span className="agency-intro-ai-name">{platform.name}</span>}
          </span>
        </li>
      ))}
    </ul>
  )
}
