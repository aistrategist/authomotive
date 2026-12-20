import {
  WORDMARK_PALETTES,
  WORDMARK_PRODUCTION_TREATMENT,
  WORDMARK_SETS,
  type WordmarkPalette,
} from '@/components/authomotive-wordmark-outline'

/**
 * Wordmark-first logo. No icon: AUTH carries the brand-colour sequence letter by
 * letter (blue, lavender, apricot, action orange) at wght 700, OMOTIVE follows in a
 * single fill at wght 400. Trimmed to its own ink, so padding is the caller's choice.
 *
 * `palette` must match the background — see WORDMARK_PALETTES. The tint-level brand
 * colours only hold up on Ink; on light backgrounds use the deep stops.
 */
const AGENCY_WORDMARK: Record<string, string> = {
  A: '#C6A875',
  U: '#C6A875',
  T: '#C6A875',
  H: '#C6A875',
  rest: '#FAF8F2',
}

export function AuthomotiveWordmark({
  className,
  palette = 'onLight',
}: {
  className?: string
  palette?: WordmarkPalette | 'agency'
}) {
  const set = WORDMARK_SETS[WORDMARK_PRODUCTION_TREATMENT]
  const colors = palette === 'agency' ? AGENCY_WORDMARK : WORDMARK_PALETTES[palette]

  return (
    <svg
      className={className}
      viewBox={`0 0 ${set.width} ${set.height}`}
      fill="none"
      preserveAspectRatio="xMinYMid meet"
      aria-hidden="true"
      focusable="false"
    >
      {set.letters.map((letter) => (
        <path key={letter.char} fill={colors[letter.char]} d={letter.d} />
      ))}
      <path fill={colors.rest} d={set.rest.d} />
    </svg>
  )
}
