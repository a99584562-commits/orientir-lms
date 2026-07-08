import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { CalendarBlank, CheckCircle, Sparkle, ArrowRight } from '@phosphor-icons/react'
import { useStore } from '../../store/store'
import { blockCounts, currentBlockIndex, progressPct, statusOf } from '../../store/selectors'
import { ProgressRing } from '../../components/ProgressRing'
import { Button, EmptyState, StatusPill } from '../../components/ui'
import { fmtDate, plural } from '../../lib/utils'
import type { Assignment } from '../../store/types'

function CourseTile({ assignment, index }: { assignment: Assignment; index: number }) {
  const course = useStore((s) => s.courses.find((c) => c.id === assignment.courseId))!
  const navigate = useNavigate()
  const st = statusOf(assignment)
  const pct = progressPct(assignment)
  const { lessons, tests } = blockCounts(course)
  const nextIdx = currentBlockIndex(assignment, course)
  const nextBlock = course.blocks[nextIdx]

  const cta = st === 'completed' ? 'Открыть' : st === 'not_started' ? 'Начать курс' : 'Продолжить'

  return (
    <div
      onClick={() => navigate(`/learn/course/${course.id}`)}
      className="group card animate-fade-up cursor-pointer overflow-hidden transition-all duration-300 ease-spring hover:-translate-y-1 hover:shadow-lg"
      style={{ animationDelay: `${index * 60}ms` }}
    >
      <div className="flex items-start gap-4 p-5">
        <div
          className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl text-2xl shadow-md"
          style={{ background: `linear-gradient(135deg, ${course.gradient[0]}, ${course.gradient[1]})` }}
        >
          {course.emoji}
        </div>
        <div className="min-w-0 flex-1">
          <div className="mb-1 flex items-center gap-2">
            <StatusPill status={st} />
            {st === 'overdue' && <span className="text-[11px] font-bold text-danger">просрочен</span>}
          </div>
          <h3 className="line-clamp-2 text-[16px] font-extrabold leading-snug tracking-tight text-ink">{course.title}</h3>
          <p className="mt-0.5 text-[12px] text-muted">
            {lessons} {plural(lessons, 'урок', 'урока', 'уроков')} · {tests} {plural(tests, 'тест', 'теста', 'тестов')}
          </p>
        </div>
        <ProgressRing value={pct} size={52} stroke={6} />
      </div>

      <div className="flex items-center justify-between gap-3 border-t border-[color:var(--line)] bg-black/[0.012] px-5 py-3.5">
        <div className="min-w-0">
          {st === 'completed' ? (
            <p className="flex items-center gap-1.5 text-[12px] font-bold text-success">
              <CheckCircle size={14} weight="fill" /> Курс пройден
            </p>
          ) : (
            <p className="truncate text-[12px] text-muted">
              Далее: <span className="font-semibold text-ink">{nextBlock?.title}</span>
            </p>
          )}
          <p className="mt-0.5 flex items-center gap-1 text-[11px] text-faint">
            <CalendarBlank size={12} weight="bold" /> срок до {fmtDate(assignment.dueAt)}
          </p>
        </div>
        <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-ink px-3.5 py-2 text-[12px] font-bold text-white transition-transform duration-300 ease-spring group-hover:translate-x-0.5">
          {cta} <ArrowRight size={13} weight="bold" />
        </span>
      </div>
    </div>
  )
}

export function MyCourses() {
  const currentId = useStore((s) => s.currentEmployeeId)
  const employees = useStore((s) => s.employees)
  const assignments = useStore((s) => s.assignments)
  const employee = employees.find((e) => e.id === currentId) ?? employees[0]

  const mine = useMemo(() => assignments.filter((a) => a.employeeId === employee.id), [assignments, employee.id])
  const done = mine.filter((a) => statusOf(a) === 'completed').length
  const active = mine.filter((a) => statusOf(a) === 'in_progress').length
  const firstName = employee.name.split(' ')[0]

  return (
    <>
      {/* Greeting hero */}
      <div className="bezel mb-7 shadow-lg">
        <div className="bezel-core relative overflow-hidden p-6 sm:p-7">
          <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-gradient-accent opacity-[0.08] blur-2xl" />
          <span className="eyebrow mb-3">
            <Sparkle size={11} weight="fill" /> Обучение
          </span>
          <h1 className="text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
            Привет, {firstName}!
          </h1>
          <p className="mt-1.5 max-w-md text-[14px] text-muted">
            {active > 0
              ? `У вас ${active} ${plural(active, 'активный курс', 'активных курса', 'активных курсов')}. Продолжим?`
              : mine.length > 0
                ? 'Все курсы под контролем. Так держать!'
                : 'Пока вам не назначено ни одного курса.'}
          </p>

          {mine.length > 0 && (
            <div className="mt-5 flex gap-6">
              <Stat value={mine.length} label="назначено" />
              <Stat value={done} label="пройдено" />
              <Stat value={active} label="в процессе" />
            </div>
          )}
        </div>
      </div>

      {mine.length === 0 ? (
        <EmptyState icon={<Sparkle size={24} weight="bold" />} title="Курсов пока нет" hint="Когда администратор назначит вам курс, он появится здесь." />
      ) : (
        <div className="grid gap-5 sm:grid-cols-2">
          {mine.map((a, i) => (
            <CourseTile key={a.id} assignment={a} index={i} />
          ))}
        </div>
      )}
    </>
  )
}

function Stat({ value, label }: { value: number; label: string }) {
  return (
    <div>
      <div className="text-2xl font-extrabold tracking-tight text-ink">{value}</div>
      <div className="text-[12px] font-semibold text-faint">{label}</div>
    </div>
  )
}
