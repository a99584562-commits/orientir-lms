import { useMemo } from 'react'
import { TrendUp, Target, Users, WarningCircle, ArrowRight } from '@phosphor-icons/react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '../../store/store'
import { computeAnalytics } from '../../store/selectors'
import { ProgressRing } from '../../components/ProgressRing'
import { Avatar, SectionHeader, StatusPill } from '../../components/ui'
import { plural } from '../../lib/utils'

function StatTile({ icon, label, value, tint }: { icon: React.ReactNode; label: string; value: React.ReactNode; tint: string }) {
  return (
    <div className="card p-5">
      <div className="mb-3 grid h-10 w-10 place-items-center rounded-xl" style={{ background: tint }}>
        {icon}
      </div>
      <p className="text-3xl font-extrabold tracking-tight text-ink">{value}</p>
      <p className="mt-0.5 text-[13px] font-semibold text-muted">{label}</p>
    </div>
  )
}

const STATUS_BAR = [
  { key: 'completed', label: 'Пройдено', color: '#10B981' },
  { key: 'in_progress', label: 'В процессе', color: '#635BFF' },
  { key: 'not_started', label: 'Не начато', color: '#C7CAD9' },
  { key: 'overdue', label: 'Просрочено', color: '#F43F5E' },
] as const

export function Analytics() {
  const { courses, employees, assignments, departments } = useStore()
  const navigate = useNavigate()
  const a = useMemo(
    () => computeAnalytics(courses, employees, assignments, departments),
    [courses, employees, assignments, departments],
  )

  const counts = { completed: a.completed, in_progress: a.inProgress, not_started: a.notStarted, overdue: a.overdue }

  return (
    <>
      <SectionHeader
        eyebrow="Аналитика"
        title="Обучение под контролем"
        subtitle="Прохождение, средний балл и точки внимания по всем назначенным курсам."
      />

      {/* KPI + completion hero */}
      <div className="mb-6 grid gap-5 lg:grid-cols-[320px_1fr]">
        <div className="bezel shadow-lg">
          <div className="bezel-core flex items-center gap-5 p-6">
            <ProgressRing value={a.completionRate} size={104} stroke={11}>
              <div className="text-center">
                <div className="text-2xl font-extrabold text-ink">{a.completionRate}%</div>
                <div className="text-[10px] font-bold uppercase tracking-wider text-faint">прошли</div>
              </div>
            </ProgressRing>
            <div>
              <p className="text-[13px] font-bold text-ink">Общее прохождение</p>
              <p className="mt-1 text-[13px] leading-snug text-muted">
                {a.completed} из {a.total} назначений завершено
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-5 sm:grid-cols-3">
          <StatTile icon={<Target size={20} weight="bold" className="text-accent-ink" />} tint="var(--accent-soft)" label="Средний балл" value={`${a.avgScore}%`} />
          <StatTile icon={<Users size={20} weight="bold" className="text-info" />} tint="rgba(59,130,246,0.12)" label="Назначений" value={a.total} />
          <StatTile icon={<WarningCircle size={20} weight="bold" className="text-danger" />} tint="rgba(244,63,94,0.12)" label="Просрочено" value={a.overdue} />
        </div>
      </div>

      {/* Status distribution */}
      <div className="card mb-6 p-5">
        <div className="mb-4 flex items-center gap-2">
          <TrendUp size={18} weight="bold" className="text-accent-ink" />
          <p className="font-extrabold text-ink">Распределение по статусам</p>
        </div>
        <div className="flex h-3 w-full overflow-hidden rounded-full bg-black/[0.04]">
          {STATUS_BAR.map((s) => {
            const pct = a.total ? (counts[s.key] / a.total) * 100 : 0
            return pct > 0 ? <div key={s.key} style={{ width: `${pct}%`, background: s.color }} className="h-full" /> : null
          })}
        </div>
        <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2">
          {STATUS_BAR.map((s) => (
            <div key={s.key} className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full" style={{ background: s.color }} />
              <span className="text-[13px] font-semibold text-ink">{counts[s.key]}</span>
              <span className="text-[13px] text-muted">{s.label}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Per department */}
        <div className="card p-5">
          <p className="mb-4 font-extrabold text-ink">Прохождение по подразделениям</p>
          <div className="space-y-4">
            {a.perDept.map((d) => (
              <div key={d.dept.id}>
                <div className="mb-1.5 flex items-center justify-between text-[13px]">
                  <span className="font-bold text-ink">{d.dept.name}</span>
                  <span className="font-semibold text-muted">
                    {d.completed}/{d.total} · {d.rate}%
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-black/[0.05]">
                  <div className="h-full rounded-full bg-gradient-accent transition-all duration-700 ease-spring" style={{ width: `${d.rate}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Hard questions */}
        <div className="card p-5">
          <p className="mb-1 font-extrabold text-ink">Сложные вопросы</p>
          <p className="mb-4 text-[12px] text-muted">Где сотрудники ошибаются чаще всего</p>
          {a.hardQuestions.length === 0 ? (
            <p className="py-8 text-center text-[13px] text-muted">Пока недостаточно данных.</p>
          ) : (
            <div className="space-y-3">
              {a.hardQuestions.map((q) => (
                <div key={q.questionId} className="rounded-2xl bg-black/[0.015] p-3 ring-1 ring-[color:var(--line)]">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="line-clamp-2 text-[13px] font-semibold text-ink">{q.text}</p>
                      <p className="mt-0.5 text-[11px] text-faint">
                        {q.courseTitle} · {q.attempts} {plural(q.attempts, 'ответ', 'ответа', 'ответов')}
                      </p>
                    </div>
                    <span className="chip shrink-0 bg-danger/12 text-danger">{q.wrongRate}% ошибок</span>
                  </div>
                  <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-black/[0.05]">
                    <div className="h-full rounded-full bg-danger/70" style={{ width: `${q.wrongRate}%` }} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* At risk */}
      <div className="card mt-6 p-5">
        <div className="mb-4 flex items-center gap-2">
          <WarningCircle size={18} weight="bold" className="text-danger" />
          <p className="font-extrabold text-ink">В зоне риска</p>
          <span className="chip bg-danger/12 text-danger">{a.atRisk.length}</span>
        </div>
        {a.atRisk.length === 0 ? (
          <p className="py-6 text-center text-[13px] text-muted">Все идут по графику 👌</p>
        ) : (
          <div className="grid gap-2 sm:grid-cols-2">
            {a.atRisk.map((r) => (
              <div key={r.assignment.id} className="flex items-center gap-3 rounded-2xl bg-black/[0.015] p-3 ring-1 ring-[color:var(--line)]">
                <Avatar name={r.employee.name} size={38} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13px] font-bold text-ink">{r.employee.name}</p>
                  <p className="truncate text-[11px] text-muted">
                    {r.course.emoji} {r.course.title} · {r.progress}%
                  </p>
                </div>
                <StatusPill status={r.status} />
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  )
}
