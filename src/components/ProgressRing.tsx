import { useId } from 'react'
import { clamp } from '../lib/utils'

interface Props {
  value: number // 0-100
  size?: number
  stroke?: number
  trackColor?: string
  from?: string
  to?: string
  children?: React.ReactNode
}

export function ProgressRing({
  value,
  size = 72,
  stroke = 8,
  trackColor = 'rgba(24,27,66,0.08)',
  from = '#635BFF',
  to = '#9B7BFF',
  children,
}: Props) {
  const id = useId().replace(/:/g, '')
  const r = (size - stroke) / 2
  const c = 2 * Math.PI * r
  const v = clamp(value, 0, 100)
  const offset = c - (v / 100) * c

  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <defs>
          <linearGradient id={`grad-${id}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={from} />
            <stop offset="100%" stopColor={to} />
          </linearGradient>
        </defs>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={trackColor} strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={`url(#grad-${id})`}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={offset}
          style={{ transition: 'stroke-dashoffset 0.9s cubic-bezier(0.32,0.72,0,1)' }}
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        {children ?? <span className="text-sm font-extrabold text-ink">{v}%</span>}
      </div>
    </div>
  )
}
