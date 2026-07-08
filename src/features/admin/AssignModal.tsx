import { useEffect, useMemo, useState } from 'react'
import { Check } from '@phosphor-icons/react'
import { Modal } from '../../components/Modal'
import { Avatar, Button } from '../../components/ui'
import { useStore } from '../../store/store'
import { cn } from '../../lib/utils'

type Fixed = { type: 'course'; courseId: string } | { type: 'employee'; employeeId: string }

function CheckBox({ on }: { on: boolean }) {
  return (
    <span
      className={cn(
        'grid h-5 w-5 shrink-0 place-items-center rounded-md ring-1 transition-all',
        on ? 'bg-gradient-accent text-white ring-transparent' : 'bg-surface ring-[color:var(--line)]',
      )}
    >
      {on && <Check size={13} weight="bold" />}
    </span>
  )
}

export function AssignModal({ open, onClose, fixed }: { open: boolean; onClose: () => void; fixed: Fixed }) {
  const { employees, courses, assignments, assign } = useStore()
  const [selected, setSelected] = useState<Set<string>>(new Set())

  useEffect(() => {
    if (open) setSelected(new Set())
  }, [open])

  const isCourse = fixed.type === 'course'
  const course = isCourse ? courses.find((c) => c.id === fixed.courseId) : null

  const rows = useMemo(() => {
    if (fixed.type === 'course') {
      return employees.map((e) => ({
        id: e.id,
        title: e.name,
        subtitle: e.position,
        assigned: assignments.some((a) => a.employeeId === e.id && a.courseId === fixed.courseId),
        avatar: e.name,
      }))
    }
    return courses.map((c) => ({
      id: c.id,
      title: c.title,
      subtitle: `${c.blocks.length} блоков`,
      assigned: assignments.some((a) => a.courseId === c.id && a.employeeId === fixed.employeeId),
      emoji: c.emoji,
    }))
  }, [fixed, employees, courses, assignments])

  const toggle = (id: string) =>
    setSelected((prev) => {
      const next = new Set(prev)
      next.has(id) ? next.delete(id) : next.add(id)
      return next
    })

  const confirm = () => {
    selected.forEach((id) => {
      if (fixed.type === 'course') assign(id, fixed.courseId)
      else assign(fixed.employeeId, id)
    })
    onClose()
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isCourse ? 'Назначить сотрудникам' : 'Назначить курсы'}
      subtitle={isCourse ? course?.title : 'Выберите курсы для сотрудника'}
      footer={
        <>
          <Button variant="ghost" size="sm" onClick={onClose}>
            Отмена
          </Button>
          <Button size="sm" disabled={selected.size === 0} onClick={confirm}>
            Назначить{selected.size > 0 ? ` · ${selected.size}` : ''}
          </Button>
        </>
      }
    >
      <div className="space-y-1">
        {rows.map((r) => (
          <button
            key={r.id}
            disabled={r.assigned}
            onClick={() => toggle(r.id)}
            className={cn(
              'flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-left transition-colors',
              r.assigned ? 'opacity-55' : 'hover:bg-black/[0.03]',
            )}
          >
            {'avatar' in r ? (
              <Avatar name={r.avatar} size={38} />
            ) : (
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-accent-soft text-lg">{r.emoji}</span>
            )}
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-bold text-ink">{r.title}</span>
              <span className="block truncate text-xs text-muted">{r.subtitle}</span>
            </span>
            {r.assigned ? (
              <span className="chip bg-success/10 text-success">Назначен</span>
            ) : (
              <CheckBox on={selected.has(r.id)} />
            )}
          </button>
        ))}
      </div>
    </Modal>
  )
}
