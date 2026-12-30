import React from 'react'

type LogoMarkProps = {
  className?: string
  size?: number
  /** Ring color for the outer arcs */
  color?: string
  /** Accent color for the overlapping center lens */
  accent?: string
}

/**
 * Option 1 — Interlocking Rings geometric mark for Joint Bank.
 * Uses exact circular arc paths so it renders identically in every browser,
 * Safari, Satori (next/og), and html2canvas (PDF/image receipt exports).
 *
 * Geometry:
 *   Left circle:  center (21, 20), r = 13.5
 *   Right circle: center (39, 20), r = 13.5
 *   Intersections: (30, 20 ± sqrt(13.5^2 - 9^2)) = (30, 9.94) & (30, 30.06)
 */
export function LogoMark({
  className,
  size = 32,
  color = 'currentColor',
  accent = '#5AA2E6',
}: LogoMarkProps) {
  const width = Math.round(size * 1.5)

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={width}
      height={size}
      viewBox="0 0 60 40"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      {/* Base rings */}
      <circle cx="21" cy="20" r="13.5" stroke={color} strokeWidth="4.5" />
      <circle cx="39" cy="20" r="13.5" stroke={color} strokeWidth="4.5" />
      {/* Center overlapping lens arcs in sky-blue */}
      <path d="M 30 9.94 A 13.5 13.5 0 0 1 30 30.06" stroke={accent} strokeWidth="4.5" />
      <path d="M 30 9.94 A 13.5 13.5 0 0 0 30 30.06" stroke={accent} strokeWidth="4.5" />
    </svg>
  )
}

export function Logo({
  size = 24,
  textClassName = 'text-xl font-semibold tracking-tight',
  color = '#FFFFFF',
  accent = '#5AA2E6',
}: {
  size?: number
  textClassName?: string
  color?: string
  accent?: string
}) {
  return (
    <span className="inline-flex items-center gap-2.5 whitespace-nowrap">
      <LogoMark size={size} color={color} accent={accent} />
      <span className={textClassName}>Joint Bank</span>
    </span>
  )
}
