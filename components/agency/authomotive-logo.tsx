type AuthomotiveLogoProps = {
  variant?: 'light' | 'dark'
  className?: string
}

const LOGO = {
  light: '/brand/authomotive-light.svg',
  dark: '/brand/authomotive-dark.svg',
} as const

export function AuthomotiveLogo({ variant = 'light', className }: AuthomotiveLogoProps) {
  return (
    <img
      src={LOGO[variant]}
      alt="Authomotive"
      width={1178}
      height={106}
      className={className}
      decoding="async"
    />
  )
}
