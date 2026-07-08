import { useMemo, useState } from 'react'
import { UserPlus, CaretDown, Sparkle, Trash, CalendarBlank } from '@phosphor-icons/react'
import { useStore } from '../../store/store'
import { progressPct, statusOf } from '../../store/selectors'
import { Avatar, Button, Chip, Field, IconButton, SectionHeader, StatusPill, Toggle } from '../../components/ui'
import { Modal } from '../../components/Modal'
import { AssignModal } from './AssignModal'
import { cn, fmtDate, plural } from '../../lib/utils'

function AddEmployeeModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const departments = useStore((s) => s.departments)
  const courses = useStore((s) => s.courses)
  const addEmployee = useStore((s) => s.addEmployee)
  const assign = useStore((s) => s.assign)

  const [name, setName] = useState('')
  const [position, setPosition] = useState('')
  const [dept, setDept] = useState(departments[0]?.id ?? '')
  const [isNew, setIsNew] = useState(true)

  const mandatory = courses.filter((c) => c.departmentId === dept && c.mandatory)

  const create = () => {
    if (!name.trim()) return
    const id = addEmployee({
      name: name.trim(),
      position: position.trim() || 'Сотрудник',
      departmentId: dept,
      email: 'new.employee@company.ru',
      hiredAt: '2026-07-08',
      isNew,
    })
    // Авто-назначение обязательных курсов подразделения — как при добавлении на портал
    mandatory.forEach((c) => assign(id, c.id))
    onClose()
    setName('')
    setPosition('')
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Новый сотрудник"
      subtitle="Как при добавлении на портал — обязательные курсы назначатся автоматически"
      footer={
        <>
          <Button variant="ghost" size="sm" onClick={onClose}>
            Отмена
          </Button>
          <Button size="sm" onClick={create} disabled={!name.trim()}>
            Добавить
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <Field label="ФИО">
          <input autoFocus className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="Иван Петров" />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Должность">
            <input className="input" value={position} onChange={(e) => setPosition(e.target.value)} placeholder="Менеджер" />
          </Field>
          <Field label="Подразделение">
            <select className="input appearance-none" value={dept} onChange={(e) => setDept(e.target.value)}>
              {departments.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
          </Field>
        </div>
        <label className="flex cursor-pointer items-center justify-between rounded-2xl bg-black/[0.015] p-3.5 ring-1 ring-[color:var(--line)]">
          <span className="text-[13px] font-bold text-ink">Новичок (онбординг)</span>
          <Toggle checked={isNew} onChange={setIsNew} />
        </label>

        {mandatory.length > 0 && (
          <div className="rounded-2xl bg-accent-soft/60 p-3.5 ring-1 ring-[color:var(--line)]">
            <p className="flex items-center gap-1.5 text-[13px] font-bold text-accent-ink">
              <Sparkle size={14} weight="fill" /> Назначится автоматически
            </p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {mandatory.map((c) => (
                <Chip key={c.id}>
                  <span>{c.emoji}</span> {c.title}
                </Chip>
              ))}
            </div>
          </div>
        )}
      </div>
    </Modal>
  )
}

function EmployeeRow({ id, index }: { id: string; index: number }) {
  const employee = useStore((s) => s.employees.find((e) => e.id === id))!
  const courses = useStore((s) => s.courses)
  const assignments = useStore((s) => s.assignments)
  const departments = useStore((s) => s.departments)
  const unassign = useStore((s) => s.unassign)
  const [open, setOpen] = useState(false)
  const [assignOpen, setAssignOpen] = useState(false)

  const dept = departments.find((d) => d.id === employee.departmentId)
  const list = useMemo(() => assignments.filter((a) => a.employeeId === id), [assignments, id])
  const done = list.filter((a) => statusOf(a) === 'completed').length
  const overdue = list.some((a) => statusOf(a) === 'overdue')

  return (
    <div className="card animate-fade-up overflow-hidden" style={{ animationDelay: `${index * 40}ms` }}>
      <div className="flex cursor-pointer items-center gap-3 p-4 transition-colors hover:bg-black/[0.012]" onClick={() => setOpen((o) => !o)}>
        <Avatar name={employee.name} size={44} />
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <p className="truncate font-extrabold text-ink">{employee.name}</p>
            {employee.isNew && <span className="chip bg-info/12 text-info">Новичок</span>}
            {overdue && <span className="chip bg-danger/12 text-danger">Просрочка</span>}
          </div>
          <p className="truncate text-[13px] text-muted">
            {employee.position} · {dept?.name}
          </p>
        </div>
        <div className="hidden text-right sm:block">
          <p className="text-sm font-bold text-ink">
            {done}/{list.length}
          </p>
          <p className="text-[11px] text-faint">курсов пройдено</p>
        </div>
        <Button
          variant="subtle"
          size="sm"
          className="hidden sm:inline-flex"
          onClick={(e) => {
            e.stopPropagation()
            setAssignOpen(true)
          }}
        >
          Назначить
        </Button>
        <CaretDown size={16} weight="bold" className={cn('shrink-0 text-faint transition-transform duration-300', open && 'rotate-180')} />
      </div>

      {open && (
        <div className="border-t border-[color:var(--line)] bg-black/[0.012] px-4 py-3">
          {list.length === 0 ? (
            <p className="py-3 text-center text-[13px] text-muted">Курсы не назначены.</p>
          ) : (
            <div className="space-y-2">
              {list.map((a) => {
                const course = courses.find((c) => c.id === a.courseId)!
                const st = statusOf(a)
                const pct = progressPct(a)
                return (
                  <div key={a.id} className="flex items-center gap-3 rounded-2xl bg-surface p-3 ring-1 ring-[color:var(--line)]">
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-accent-soft text-lg">{course.emoji}</span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[13px] font-bold text-ink">{course.title}</p>
                      <div className="mt-1.5 flex items-center gap-2">
                        <div className="h-1.5 w-24 overflow-hidden rounded-full bg-black/[0.06]">
                          <div className="h-full rounded-full bg-gradient-accent" style={{ width: `${pct}%` }} />
                        </div>
                        <span className="text-[11px] font-semibold text-muted">{pct}%</span>
                        <span className="hidden items-center gap-1 text-[11px] text-faint sm:flex">
                          <CalendarBlank size={12} weight="bold" /> до {fmtDate(a.dueAt)}
                        </span>
                      </div>
                    </div>
                    <StatusPill status={st} />
                    <IconButton
                      className="h-8 w-8 hover:text-danger"
                      title="Снять назначение"
                      onClick={() => confirm('Снять назначение курса?') && unassign(a.id)}
                    >
                      <Trash size={14} weight="bold" />
                    </IconButton>
                  </div>
                )
              })}
            </div>
          )}
          <div className="mt-2 sm:hidden">
            <Button variant="subtle" size="sm" className="w-full" onClick={() => setAssignOpen(true)}>
              Назначить курсы
            </Button>
          </div>
        </div>
      )}

      <AssignModal open={assignOpen} onClose={() => setAssignOpen(false)} fixed={{ type: 'employee', employeeId: id }} />
    </div>
  )
}

export function Employees() {
  const employees = useStore((s) => s.employees)
  const [adding, setAdding] = useState(false)

  return (
    <>
      <SectionHeader
        eyebrow="Команда"
        title="Сотрудники"
        subtitle="Назначайте курсы вручную или автоматически при добавлении на портал. Следите за прогрессом каждого."
        action={
          <Button icon={<UserPlus size={17} weight="bold" />} onClick={() => setAdding(true)}>
            Добавить сотрудника
          </Button>
        }
      />

      <p className="mb-4 text-[13px] font-semibold text-muted">
        {employees.length} {plural(employees.length, 'человек', 'человека', 'человек')} в команде
      </p>

      <div className="space-y-3">
        {employees.map((e, i) => (
          <EmployeeRow key={e.id} id={e.id} index={i} />
        ))}
      </div>

      <AddEmployeeModal open={adding} onClose={() => setAdding(false)} />
    </>
  )
}
