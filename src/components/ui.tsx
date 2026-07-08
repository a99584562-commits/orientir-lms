import { motion } from 'framer-motion'
import type { ReactNode } from 'react'
import { CaretRight } from '@phosphor-icons/react'
import { cn, initials } from '../lib/utils'
import type { AssignmentStatus } from '../store/types'
import { STATUS_META } from '../store/selectors'

/* ---------- Button ---------- */
type BtnVariant = 'primary' | 'ghost' | 'subtle'
export function Button({
  children,
  variant = 'primary',
  className,
  icon,
  arrow,
  size = 'md',
  ...rest
}: {
  children: ReactNode
  variant?: BtnVariant
  className?: string
  icon?: ReactNode
  arrow?: boolean
  size?: 'sm' | 'md'
} & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  const cls = { primary: 'btn-primary', ghost: 'btn-ghost', subtle: 'btn-subtle' }[variant]
  const pad = size === 'sm' ? 'px-4 py-2 text-[13px]' : 'px-5 py-2.5 text-sm'
  return (
    <button className={cn(cls, pad, 'group', className)} {...rest}>
      {icon}
      {children}
      {arrow && (
        <span className="ml-0.5 grid h-6 w-6 place-items-center rounded-full bg-white/20 transition-transform duration-300 ease-spring group-hover:translate-x-0.5">
          <CaretRight size={13} weight="bold" />
        </span>
      )}
    </button>
  )
}

/* ---------- Icon button ---------- */
export function IconButton({
  children,
  className,
  ...rest
}: { children: ReactNode; className?: string } & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      className={cn(
        'grid h-9 w-9 place-items-center rounded-full text-muted ring-1 ring-[color:var(--line)] transition-all duration-300 ease-spring hover:bg-black/[0.04] hover:text-ink active:scale-95 disabled:opacity-40',
        className,
      )}
      {...rest}
    >
      {children}
    </button>
  )
}

/* ---------- Status pill ---------- */
export function StatusPill({ status }: { status: AssignmentStatus }) {
  const m = STATUS_META[status]
  return (
    <span className="chip" style={{ background: m.bg, color: m.color }}>
      <span className="h-1.5 w-1.5 rounded-full" style={{ background: m.color }} />
      {m.label}
    </span>
  )
}

/* ---------- Generic chip ---------- */
export function Chip({ children, className, tone = 'neutral' }: { children: ReactNode; className?: string; tone?: 'neutral' | 'accent' }) {
  return (
    <span
      className={cn(
        'chip ring-1',
        tone === 'accent'
          ? 'text-accent-ink ring-transparent'
          : 'bg-black/[0.03] text-muted ring-[color:var(--line)]',
        className,
      )}
      style={tone === 'accent' ? { background: 'var(--accent-soft)' } : undefined}
    >
      {children}
    </span>
  )
}

/* ---------- Avatar ---------- */
const AV_GRADS = [
  ['#635BFF', '#9B7BFF'],
  ['#0EA5E9', '#6366F1'],
  ['#10B981', '#0EA5E9'],
  ['#F59E0B', '#F43F5E'],
  ['#EC4899', '#8B5CF6'],
  ['#14B8A6', '#22C55E'],
]
export function Avatar({ name, size = 40, className }: { name: string; size?: number; className?: string }) {
  const hash = [...name].reduce((a, c) => a + c.charCodeAt(0), 0)
  const [from, to] = AV_GRADS[hash % AV_GRADS.length]
  return (
    <div
      className={cn('grid shrink-0 place-items-center rounded-full font-bold text-white shadow-sm', className)}
      style={{ width: size, height: size, background: `linear-gradient(135deg, ${from}, ${to})`, fontSize: size * 0.36 }}
    >
      {initials(name)}
    </div>
  )
}

/* ---------- Segmented control ---------- */
export function Segmented<T extends string>({
  options,
  value,
  onChange,
  className,
}: {
  options: { value: T; label: ReactNode }[]
  value: T
  onChange: (v: T) => void
  className?: string
}) {
  return (
    <div className={cn('inline-flex rounded-full bg-black/[0.04] p-1 ring-1 ring-[color:var(--line)]', className)}>
      {options.map((o) => {
        const active = o.value === value
        return (
          <button
            key={o.value}
            onClick={() => onChange(o.value)}
            className="relative rounded-full px-4 py-1.5 text-[13px] font-semibold transition-colors"
          >
            {active && (
              <motion.div
                layoutId={`seg-${options.map((x) => x.value).join()}`}
                className="absolute inset-0 rounded-full bg-surface shadow-sm ring-1 ring-[color:var(--line)]"
                transition={{ type: 'spring', stiffness: 400, damping: 32 }}
              />
            )}
            <span className={cn('relative z-10', active ? 'text-ink' : 'text-muted')}>{o.label}</span>
          </button>
        )
      })}
    </div>
  )
}

/* ---------- Toggle ---------- */
export function Toggle({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      onClick={() => onChange(!checked)}
      className={cn(
        'relative h-6 w-11 shrink-0 rounded-full transition-colors duration-300 ease-spring',
        checked ? 'bg-gradient-accent' : 'bg-black/[0.12]',
      )}
    >
      <motion.span
        className="absolute top-0.5 h-5 w-5 rounded-full bg-white shadow-sm"
        animate={{ left: checked ? 22 : 2 }}
        transition={{ type: 'spring', stiffness: 500, damping: 34 }}
      />
    </button>
  )
}

/* ---------- Form field ---------- */
export function Field({ label, hint, children }: { label?: string; hint?: string; children: ReactNode }) {
  return (
    <label className="block">
      {label && <span className="mb-1.5 block text-[13px] font-semibold text-ink">{label}</span>}
      {children}
      {hint && <span className="mt-1 block text-xs text-faint">{hint}</span>}
    </label>
  )
}

/* ---------- Section header ---------- */
export function SectionHeader({
  eyebrow,
  title,
  subtitle,
  action,
}: {
  eyebrow?: string
  title: ReactNode
  subtitle?: ReactNode
  action?: ReactNode
}) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        {eyebrow && <span className="eyebrow mb-2">{eyebrow}</span>}
        <h1 className="text-2xl font-extrabold tracking-tight text-ink sm:text-[28px]">{title}</h1>
        {subtitle && <p className="mt-1 max-w-xl text-sm text-muted">{subtitle}</p>}
      </div>
      {action}
    </div>
  )
}

/* ---------- Empty state ---------- */
export function EmptyState({ icon, title, hint, action }: { icon?: ReactNode; title: string; hint?: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-[color:var(--line)] bg-black/[0.015] px-6 py-16 text-center">
      {icon && <div className="mb-3 grid h-14 w-14 place-items-center rounded-2xl bg-accent-soft text-accent-ink">{icon}</div>}
      <p className="font-bold text-ink">{title}</p>
      {hint && <p className="mt-1 max-w-sm text-sm text-muted">{hint}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  )
}
