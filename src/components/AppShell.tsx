import { useEffect, useRef, useState } from 'react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import {
  ChartBar,
  Books,
  UsersThree,
  GraduationCap,
  ArrowClockwise,
  CaretDown,
  Check,
} from '@phosphor-icons/react'
import { useStore } from '../store/store'
import { cn } from '../lib/utils'
import { Avatar, Segmented } from './ui'
import type { Role } from '../store/types'

function Logo({ size = 34 }: { size?: number }) {
  return (
    <div
      className="grid place-items-center rounded-[0.7rem] shadow-glow"
      style={{ width: size, height: size, background: 'linear-gradient(135deg,#635BFF,#9B7BFF)' }}
    >
      <svg width={size * 0.6} height={size * 0.6} viewBox="0 0 24 24" fill="none">
        <circle cx="12" cy="12" r="8" stroke="white" strokeWidth="2" />
        <path d="M12 7l2 5-2 5-2-5 2-5z" fill="white" />
      </svg>
    </div>
  )
}

const adminNav = [
  { to: '/admin', label: 'Курсы', icon: Books, end: true },
  { to: '/admin/employees', label: 'Сотрудники', icon: UsersThree, end: false },
  { to: '/admin/analytics', label: 'Аналитика', icon: ChartBar, end: false },
]
const learnerNav = [{ to: '/learn', label: 'Мои курсы', icon: GraduationCap, end: true }]

function EmployeePicker() {
  const employees = useStore((s) => s.employees)
  const currentId = useStore((s) => s.currentEmployeeId)
  const setCurrent = useStore((s) => s.setCurrentEmployee)
  const current = employees.find((e) => e.id === currentId) ?? employees[0]
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', onClick)
    return () => document.removeEventListener('mousedown', onClick)
  }, [])

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-2 rounded-full bg-surface py-1 pl-1 pr-3 ring-1 ring-[color:var(--line)] transition-all hover:shadow-sm"
      >
        <Avatar name={current.name} size={28} />
        <span className="hidden text-[13px] font-bold text-ink sm:block">{current.name.split(' ')[0]}</span>
        <CaretDown size={13} weight="bold" className="text-faint" />
      </button>
      {open && (
        <div className="absolute right-0 z-40 mt-2 w-64 origin-top-right animate-pop-in rounded-2xl bg-surface p-1.5 shadow-lg ring-1 ring-[color:var(--line)]">
          <p className="px-3 py-2 text-[11px] font-bold uppercase tracking-wider text-faint">Войти как сотрудник</p>
          {employees.map((e) => (
            <button
              key={e.id}
              onClick={() => {
                setCurrent(e.id)
                setOpen(false)
              }}
              className="flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left transition-colors hover:bg-black/[0.03]"
            >
              <Avatar name={e.name} size={30} />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[13px] font-bold text-ink">{e.name}</span>
                <span className="block truncate text-[11px] text-muted">{e.position}</span>
              </span>
              {e.id === currentId && <Check size={15} weight="bold" className="text-accent-ink" />}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

function NavItems({ onNavigate }: { onNavigate?: () => void }) {
  const role = useStore((s) => s.role)
  const nav = role === 'admin' ? adminNav : learnerNav
  return (
    <>
      {nav.map((n) => (
        <NavLink
          key={n.to}
          to={n.to}
          end={n.end}
          onClick={onNavigate}
          className={({ isActive }) => cn('nav-item no-tap', isActive && 'nav-item-active')}
        >
          <n.icon size={19} weight="bold" />
          {n.label}
        </NavLink>
      ))}
    </>
  )
}

function RoleSwitch() {
  const role = useStore((s) => s.role)
  const setRole = useStore((s) => s.setRole)
  const navigate = useNavigate()
  return (
    <Segmented<Role>
      value={role}
      onChange={(r) => {
        setRole(r)
        navigate(r === 'admin' ? '/admin' : '/learn')
      }}
      options={[
        { value: 'admin', label: 'Админ' },
        { value: 'learner', label: 'Сотрудник' },
      ]}
    />
  )
}

export function AppShell() {
  const role = useStore((s) => s.role)
  const resetDemo = useStore((s) => s.resetDemo)
  const location = useLocation()

  // scroll to top on route change
  const mainRef = useRef<HTMLElement>(null)
  useEffect(() => {
    mainRef.current?.scrollTo({ top: 0 })
    window.scrollTo({ top: 0 })
  }, [location.pathname])

  return (
    <div className="min-h-[100dvh]">
      <div className="mesh-bg" />

      <div className="mx-auto flex max-w-[1440px]">
        {/* Sidebar (desktop) */}
        <aside className="sticky top-0 hidden h-[100dvh] w-[264px] shrink-0 flex-col border-r border-[color:var(--line)] px-5 py-6 lg:flex">
          <div className="flex items-center gap-2.5 px-1">
            <Logo />
            <div>
              <div className="text-[17px] font-extrabold leading-none tracking-tight text-ink">Ориентир</div>
              <div className="mt-1 text-[11px] font-medium text-faint">база знаний и обучение</div>
            </div>
          </div>

          <nav className="mt-8 flex flex-col gap-1">
            <p className="mb-1 px-3 text-[11px] font-bold uppercase tracking-wider text-faint">
              {role === 'admin' ? 'Администрирование' : 'Обучение'}
            </p>
            <NavItems />
          </nav>

          <div className="mt-auto space-y-3">
            <div className="rounded-2xl bg-accent-soft/60 p-4 ring-1 ring-[color:var(--line)]">
              <p className="text-[13px] font-bold text-ink">Демо-режим</p>
              <p className="mt-1 text-[12px] leading-snug text-muted">
                Данные хранятся локально. Интеграция с Битрикс24 — следующим этапом.
              </p>
              <button
                onClick={() => {
                  if (confirm('Сбросить демо к исходным данным?')) resetDemo()
                }}
                className="mt-3 inline-flex items-center gap-1.5 text-[12px] font-bold text-accent-ink transition-opacity hover:opacity-70"
              >
                <ArrowClockwise size={13} weight="bold" /> Сбросить данные
              </button>
            </div>
          </div>
        </aside>

        {/* Main column */}
        <div className="flex min-w-0 flex-1 flex-col">
          {/* Topbar */}
          <header className="glass sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-[color:var(--line)] px-4 py-3 sm:px-6 lg:px-8">
            <div className="flex items-center gap-2.5 lg:hidden">
              <Logo size={30} />
              <span className="text-[15px] font-extrabold tracking-tight text-ink">Ориентир</span>
            </div>
            <div className="hidden lg:block">
              <RoleSwitch />
            </div>
            <div className="flex items-center gap-2.5">
              <div className="lg:hidden">
                <RoleSwitch />
              </div>
              {role === 'learner' && <EmployeePicker />}
            </div>
          </header>

          {/* Mobile nav pills */}
          <div className="flex gap-2 overflow-x-auto px-4 py-3 sm:px-6 lg:hidden">
            <NavItems />
          </div>

          <main ref={mainRef} className="flex-1 px-4 py-6 pb-28 sm:px-6 lg:px-8 lg:py-8">
            <div className="mx-auto max-w-[1100px]">
              <Outlet />
            </div>
          </main>
        </div>
      </div>
    </div>
  )
}
