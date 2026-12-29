const platforms = [
  {
    id: 'chatgpt',
    name: 'ChatGPT',
    src: '/brand-marks/ai/openai.svg',
  },
  {
    id: 'gemini',
    name: 'Google Gemini',
    src: '/brand-marks/ai/gemini-color.svg',
  },
  {
    id: 'overviews',
    name: 'Google AI Overviews',
    src: '/brand-marks/ai/google-color.svg',
    lockup: 'AI Overviews',
  },
  {
    id: 'perplexity',
    name: 'Perplexity',
    src: '/brand-marks/ai/perplexity-color.svg',
  },
  {
    id: 'copilot',
    name: 'Microsoft Copilot',
    src: '/brand-marks/ai/copilot-color.svg',
  },
  {
    id: 'claude',
    name: 'Claude',
    src: '/brand-marks/ai/claude-color.svg',
  },
  {
    id: 'grok',
    name: 'Grok',
    src: '/brand-marks/ai/grok.svg',
  },
] as const

export function AgencyAiMarks({
  className,
  decorative = false,
}: {
  className?: string
  decorative?: boolean
}) {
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
