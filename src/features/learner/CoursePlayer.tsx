import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  Lock,
  CheckCircle,
  BookOpen,
  Exam,
  Lightbulb,
  Quotes,
  ArrowRight,
  Trophy,
  SealCheck,
} from '@phosphor-icons/react'
import { useStore } from '../../store/store'
import { blockUnlocked, currentBlockIndex, progressPct, statusOf } from '../../store/selectors'
import { Button, StatusPill } from '../../components/ui'
import { VideoFrame } from '../../components/Media'
import { TestRunner } from './TestRunner'
import { cn, fmtDate } from '../../lib/utils'
import type { LessonBlock } from '../../store/types'

function LessonView({ block }: { block: LessonBlock }) {
  return (
    <article className="space-y-5">
      {block.sections.map((s) => {
        if (s.kind === 'callout') {
          return (
            <div key={s.id} className="rounded-2xl bg-accent-soft/70 p-4 ring-1 ring-accent/15">
              <div className="flex items-start gap-3">
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-white/70 text-accent-ink">
                  <Lightbulb size={17} weight="fill" />
                </span>
                <div>
                  {s.title && <p className="font-extrabold text-ink">{s.title}</p>}
                  <p className="mt-0.5 text-[14.5px] leading-relaxed text-ink/80">{s.body}</p>
                </div>
              </div>
            </div>
          )
        }
        if (s.kind === 'quote') {
          return (
            <blockquote key={s.id} className="relative rounded-2xl bg-black/[0.02] p-5 pl-12 ring-1 ring-[color:var(--line)]">
              <Quotes size={22} weight="fill" className="absolute left-4 top-4 text-accent/40" />
              <p className="text-[15px] font-medium italic leading-relaxed text-ink/80">{s.body}</p>
            </blockquote>
          )
        }
        if (s.kind === 'list') {
          return (
            <div key={s.id}>
              {s.title && <h3 className="mb-2 text-[15px] font-extrabold text-ink">{s.title}</h3>}
              <ul className="space-y-2">
                {(s.items ?? []).filter(Boolean).map((it, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-gradient-accent" />
                    <span className="text-[14.5px] leading-relaxed text-ink/80">{it}</span>
                  </li>
                ))}
              </ul>
            </div>
          )
        }
        if (s.kind === 'image') {
          return (
            <figure key={s.id} className="space-y-2">
              {s.title && <h3 className="text-[15px] font-extrabold text-ink">{s.title}</h3>}
              {s.url ? (
                <div className="overflow-hidden rounded-2xl bg-black/[0.02] ring-1 ring-[color:var(--line)]">
                  <img src={s.url} alt={s.caption || s.title || ''} className="w-full object-contain" />
                </div>
              ) : (
                <div className="grid h-40 place-items-center rounded-2xl bg-black/[0.02] text-sm text-faint ring-1 ring-[color:var(--line)]">
                  Изображение не задано
                </div>
              )}
              {s.caption && <figcaption className="text-center text-[13px] text-muted">{s.caption}</figcaption>}
            </figure>
          )
        }
        if (s.kind === 'video') {
          return (
            <figure key={s.id} className="space-y-2">
              {s.title && <h3 className="text-[15px] font-extrabold text-ink">{s.title}</h3>}
              <div className="aspect-video overflow-hidden rounded-2xl bg-black ring-1 ring-[color:var(--line)]">
                <VideoFrame url={s.url} />
              </div>
              {s.caption && <figcaption className="text-center text-[13px] text-muted">{s.caption}</figcaption>}
            </figure>
          )
        }
        return (
          <div key={s.id}>
            {s.title && <h3 className="mb-1.5 text-[15px] font-extrabold text-ink">{s.title}</h3>}
            <p className="whitespace-pre-line text-[14.5px] leading-relaxed text-ink/80">{s.body}</p>
          </div>
        )
      })}
    </article>
  )
}

export function CoursePlayer() {
  const { courseId = '' } = useParams()
  const navigate = useNavigate()
  const currentId = useStore((s) => s.currentEmployeeId)
  const course = useStore((s) => s.courses.find((c) => c.id === courseId))
  const assignment = useStore((s) => s.assignments.find((x) => x.employeeId === currentId && x.courseId === courseId))
  const completeLesson = useStore((s) => s.completeLesson)

  const [selectedIndex, setSelectedIndex] = useState(() =>
    course && assignment ? currentBlockIndex(assignment, course) : 0,
  )

  if (!course || !assignment) {
    return (
      <div className="py-20 text-center">
        <p className="font-bold text-ink">Курс вам не назначен</p>
        <p className="mt-1 text-sm text-muted">Обратитесь к администратору или выберите другой курс.</p>
        <Link to="/learn" className="mt-4 inline-block font-bold text-accent-ink">
          ← Мои курсы
        </Link>
      </div>
    )
  }

  const block = course.blocks[selectedIndex]
  const bp = assignment.blocks.find((b) => b.blockId === block?.id) ?? { blockId: block?.id, completed: false, attempts: [] }
  const isLast = selectedIndex === course.blocks.length - 1
  const pct = progressPct(assignment)
  const courseDone = statusOf(assignment) === 'completed'

  const goNext = () => setSelectedIndex((i) => Math.min(i + 1, course.blocks.length - 1))
  const onCompleteLesson = () => {
    completeLesson(assignment.id, block.id)
    if (!isLast) goNext()
  }

  return (
    <>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <Link to="/learn" className="inline-flex items-center gap-1.5 text-[13px] font-bold text-muted transition-colors hover:text-ink">
          <ArrowLeft size={15} weight="bold" /> Мои курсы
        </Link>
        <div className="flex items-center gap-3">
          <div className="hidden h-2 w-40 overflow-hidden rounded-full bg-black/[0.06] sm:block">
            <div className="h-full rounded-full bg-gradient-accent transition-all duration-700 ease-spring" style={{ width: `${pct}%` }} />
          </div>
          <span className="text-[13px] font-bold text-ink">{pct}%</span>
          <StatusPill status={statusOf(assignment)} />
        </div>
      </div>

      {/* Course title */}
      <div className="mb-6 flex items-center gap-4">
        <div
          className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl text-2xl shadow-md"
          style={{ background: `linear-gradient(135deg, ${course.gradient[0]}, ${course.gradient[1]})` }}
        >
          {course.emoji}
        </div>
        <div>
          <h1 className="text-xl font-extrabold tracking-tight text-ink sm:text-2xl">{course.title}</h1>
          {course.description && <p className="mt-0.5 max-w-xl text-[13px] text-muted">{course.description}</p>}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[300px_1fr]">
        {/* Block nav */}
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <p className="mb-2 px-1 text-[11px] font-bold uppercase tracking-wider text-faint">Программа курса</p>
          <div className="space-y-1.5">
            {course.blocks.map((b, i) => {
              const done = assignment.blocks.find((x) => x.blockId === b.id)?.completed
              const unlocked = blockUnlocked(assignment, course, i)
              const active = i === selectedIndex
              return (
                <button
                  key={b.id}
                  disabled={!unlocked}
                  onClick={() => setSelectedIndex(i)}
                  className={cn(
                    'flex w-full items-center gap-3 rounded-2xl border p-2.5 text-left transition-all duration-300 ease-spring',
                    active ? 'border-accent/40 bg-surface shadow-md ring-1 ring-accent/20' : 'border-transparent hover:bg-black/[0.03]',
                    !unlocked && 'cursor-not-allowed opacity-55',
                  )}
                >
                  <span
                    className={cn(
                      'grid h-8 w-8 shrink-0 place-items-center rounded-xl',
                      done ? 'bg-success/15 text-success' : !unlocked ? 'bg-black/[0.05] text-faint' : b.kind === 'lesson' ? 'bg-info/12 text-info' : 'bg-accent-soft text-accent-ink',
                    )}
                  >
                    {done ? <CheckCircle size={17} weight="fill" /> : !unlocked ? <Lock size={15} weight="bold" /> : b.kind === 'lesson' ? <BookOpen size={16} weight="bold" /> : <Exam size={16} weight="bold" />}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className={cn('block truncate text-[13px] font-bold', active ? 'text-ink' : 'text-ink/80')}>{b.title}</span>
                    <span className="block text-[11px] text-faint">{b.kind === 'lesson' ? 'Урок' : 'Тест'}</span>
                  </span>
                </button>
              )
            })}
          </div>
        </aside>

        {/* Content */}
        <div>
          {courseDone && (
            <div className="mb-5 overflow-hidden rounded-3xl bg-gradient-accent p-[1.5px] shadow-glow">
              <div className="flex items-center gap-4 rounded-[calc(1.5rem-1.5px)] bg-surface p-5">
                <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-gradient-accent text-white">
                  <Trophy size={26} weight="fill" />
                </span>
                <div className="flex-1">
                  <p className="flex items-center gap-1.5 font-extrabold text-ink">
                    <SealCheck size={17} weight="fill" className="text-success" /> Курс пройден!
                  </p>
                  <p className="text-[13px] text-muted">Завершён {fmtDate(assignment.completedAt)}. Сертификат доступен в вашем профиле.</p>
                </div>
              </div>
            </div>
          )}

          <div className="card p-6 sm:p-7">
            {block.kind === 'lesson' ? (
              <>
                <div className="mb-5 flex items-center gap-2">
                  <span className="chip bg-info/12 text-info">
                    <BookOpen size={13} weight="bold" /> Урок · {block.minutes} мин
                  </span>
                  {bp.completed && (
                    <span className="chip bg-success/12 text-success">
                      <CheckCircle size={13} weight="fill" /> Пройден
                    </span>
                  )}
                </div>
                <h2 className="mb-5 text-2xl font-extrabold tracking-tight text-ink">{block.title}</h2>
                <LessonView block={block} />

                <div className="mt-7 flex items-center justify-between border-t border-[color:var(--line)] pt-5">
                  <span className="text-[13px] text-muted">
                    Блок {selectedIndex + 1} из {course.blocks.length}
                  </span>
                  {bp.completed ? (
                    !isLast ? (
                      <Button onClick={goNext} arrow>
                        Следующий блок
                      </Button>
                    ) : (
                      <span className="flex items-center gap-1.5 text-[13px] font-bold text-success">
                        <CheckCircle size={15} weight="fill" /> Всё пройдено
                      </span>
                    )
                  ) : (
                    <Button onClick={onCompleteLesson} arrow>
                      Отметить пройденным
                    </Button>
                  )}
                </div>
              </>
            ) : (
              <TestRunner key={block.id} assignmentId={assignment.id} block={block} progress={bp as any} onDone={goNext} />
            )}
          </div>
        </div>
      </div>
    </>
  )
}
