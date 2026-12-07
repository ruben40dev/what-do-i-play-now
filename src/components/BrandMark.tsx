interface BrandMarkProps {
  className?: string
}

/** Custom SVG emblem matching the precision reticle & play monogram in favicon.svg. */
export function BrandMark({ className = 'h-5 w-5' }: BrandMarkProps) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <rect
        x="2"
        y="2"
        width="28"
        height="28"
        rx="8"
        stroke="currentColor"
        strokeOpacity="0.28"
        strokeWidth="1.5"
      />
      <path
        d="M12.5 10.25L22.5 16L12.5 21.75V10.25Z"
        fill="currentColor"
      />
      <circle cx="9.25" cy="9.25" r="1.5" fill="currentColor" fillOpacity="0.9" />
    </svg>
  )
}
