import { useMemo, useState } from 'react'
import { CheckCircle, XCircle, Exam, Clock, Trophy, ArrowClockwise, Check, ArrowRight, Info } from '@phosphor-icons/react'
import type { Attempt, BlockProgress, Question, TestBlock } from '../../store/types'
import { useStore } from '../../store/store'
import { Button } from '../../components/ui'
import { ProgressRing } from '../../components/ProgressRing'
import { cn, plural } from '../../lib/utils'

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

type Phase = 'intro' | 'running' | 'result'

export function TestRunner({
  assignmentId,
  block,
  progress,
  onDone,
}: {
  assignmentId: string
  block: TestBlock
  progress: BlockProgress
  onDone: () => void
}) {
  const submitTest = useStore((s) => s.submitTest)
  const attemptsUsed = progress.attempts.length
  const attemptsAllowed = block.settings.attempts
  const canAttempt = attemptsAllowed === 0 || attemptsUsed < attemptsAllowed
  const lastAttempt = progress.attempts[attemptsUsed - 1] ?? null

  const [phase, setPhase] = useState<Phase>(progress.completed || lastAttempt ? 'result' : 'intro')
  const [answers, setAnswers] = useState<Record<string, string[]>>({})
  const [result, setResult] = useState<Attempt | null>(lastAttempt)

  const questions = useMemo(
    () => (block.settings.shuffle ? shuffle(block.questions) : block.questions),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [block.id, phase === 'running'],
  )

  const answeredCount = Object.values(answers).filter((v) => v.length > 0).length
  const allAnswered = answeredCount === block.questions.length

  const select = (q: Question, oid: string) => {
    setAnswers((prev) => {
      if (q.type === 'multiple') {
        const set = new Set(prev[q.id] ?? [])
        set.has(oid) ? set.delete(oid) : set.add(oid)
        return { ...prev, [q.id]: [...set] }
      }
      return { ...prev, [q.id]: [oid] }
    })
  }

  const submit = () => {
    const att = submitTest(assignmentId, block.id, answers)
    setResult(att)
    setPhase('result')
  }

  const startAttempt = () => {
    setAnswers({})
    setResult(null)
    setPhase('running')
  }

  /* -------- INTRO -------- */
  if (phase === 'intro') {
    return (
      <div className="mx-auto max-w-lg py-6 text-center">
        <div className="mx-auto mb-5 grid h-16 w-16 place-items-center rounded-2xl bg-accent-soft text-accent-ink">
          <Exam size={30} weight="bold" />
        </div>
        <h2 className="text-xl font-extrabold tracking-tight text-ink">{block.title}</h2>
        <p className="mt-1 text-sm text-muted">Ответьте на вопросы, чтобы пройти этот блок.</p>

        <div className="mx-auto mt-6 grid max-w-sm grid-cols-3 gap-3">
          <Meta value={block.questions.length} label={plural(block.questions.length, 'вопрос', 'вопроса', 'вопросов')} />
          <Meta value={`${block.settings.passScore}%`} label="проходной" />
          <Meta value={attemptsAllowed === 0 ? '∞' : attemptsAllowed} label={plural(attemptsAllowed || 2, 'попытка', 'попытки', 'попыток')} />
        </div>

        {block.settings.timeLimitMin && (
          <p className="mt-4 inline-flex items-center gap-1.5 text-[13px] font-semibold text-muted">
            <Clock size={14} weight="bold" /> Рекомендуемое время — {block.settings.timeLimitMin} мин
          </p>
        )}

        <div className="mt-7">
          <Button size="md" onClick={startAttempt} arrow>
            Начать тест
          </Button>
        </div>
      </div>
    )
  }

  /* -------- RUNNING -------- */
  if (phase === 'running') {
    return (
      <div>
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-extrabold tracking-tight text-ink">{block.title}</h2>
            <p className="text-[13px] text-muted">
              Отвечено {answeredCount} из {block.questions.length}
            </p>
          </div>
          <div className="h-2 w-28 overflow-hidden rounded-full bg-black/[0.06]">
            <div className="h-full rounded-full bg-gradient-accent transition-all duration-500" style={{ width: `${(answeredCount / block.questions.length) * 100}%` }} />
          </div>
        </div>

        <div className="space-y-4">
          {questions.map((q, i) => {
            const opts = block.settings.shuffle ? shuffle(q.options) : q.options
            const sel = answers[q.id] ?? []
            return (
              <div key={q.id} className="card p-5">
                <div className="mb-3 flex items-start gap-3">
                  <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-accent-soft text-[13px] font-extrabold text-accent-ink">
                    {i + 1}
                  </span>
                  <p className="pt-0.5 font-bold text-ink">{q.text}</p>
                </div>
                {q.type === 'multiple' && <p className="mb-2 pl-10 text-[12px] font-semibold text-faint">Выберите все верные варианты</p>}
                <div className="space-y-2 pl-10">
                  {opts.map((o) => {
                    const on = sel.includes(o.id)
                    return (
                      <button
                        key={o.id}
                        onClick={() => select(q, o.id)}
                        className={cn(
                          'flex w-full items-center gap-3 rounded-2xl border p-3 text-left transition-all duration-200',
                          on ? 'border-accent/50 bg-accent-soft/60 ring-1 ring-accent/20' : 'border-[color:var(--line)] hover:border-accent/30 hover:bg-black/[0.015]',
                        )}
                      >
                        <span
                          className={cn(
                            'grid h-6 w-6 shrink-0 place-items-center ring-1 transition-all',
                            q.type === 'multiple' ? 'rounded-md' : 'rounded-full',
                            on ? 'bg-gradient-accent text-white ring-transparent' : 'bg-surface ring-[color:var(--line)]',
                          )}
                        >
                          {on && <Check size={13} weight="bold" />}
                        </span>
                        <span className="text-[14px] font-semibold text-ink">{o.text}</span>
                      </button>
                    )
                  })}
                </div>
              </div>
            )
          })}
        </div>

        <div className="sticky bottom-4 mt-6 flex items-center justify-between gap-3 rounded-2xl bg-surface/90 p-2 pl-5 shadow-lg ring-1 ring-[color:var(--line)] backdrop-blur">
          <span className="text-[13px] font-semibold text-muted">
            {allAnswered ? 'Все вопросы отвечены' : `Осталось ответить: ${block.questions.length - answeredCount}`}
          </span>
          <Button onClick={submit} disabled={!allAnswered}>
            Завершить тест
          </Button>
        </div>
      </div>
    )
  }

  /* -------- RESULT -------- */
  const res = result!
  const passed = res.passed
  return (
    <div className="mx-auto max-w-2xl py-2">
      <div className={cn('mb-6 flex flex-col items-center rounded-3xl p-7 text-center ring-1', passed ? 'bg-success/[0.06] ring-success/20' : 'bg-danger/[0.05] ring-danger/20')}>
        <ProgressRing value={res.score} size={116} stroke={12} from={passed ? '#10B981' : '#F43F5E'} to={passed ? '#34D399' : '#FB7185'}>
          <div className="text-center">
            <div className="text-2xl font-extrabold text-ink">{res.score}%</div>
            <div className="text-[10px] font-bold uppercase tracking-wider text-faint">результат</div>
          </div>
        </ProgressRing>
        <div className="mt-4 flex items-center gap-2">
          {passed ? <Trophy size={22} weight="fill" className="text-success" /> : <XCircle size={22} weight="fill" className="text-danger" />}
          <h2 className="text-xl font-extrabold tracking-tight text-ink">{passed ? 'Тест пройден!' : 'Пока не пройден'}</h2>
        </div>
        <p className="mt-1 text-sm text-muted">
          {passed
            ? 'Отличная работа. Можно двигаться дальше.'
            : `Нужно набрать ${block.settings.passScore}%. ${canAttempt ? 'Попробуйте ещё раз.' : 'Попытки закончились — обратитесь к наставнику.'}`}
        </p>
      </div>

      {/* Review */}
      {block.settings.showAnswers && (
        <div className="mb-6 space-y-3">
          <p className="text-[13px] font-bold text-ink">Разбор ответов</p>
          {block.questions.map((q, i) => {
            const given = res.answers[q.id] ?? []
            const ok = arraysEqual(given, q.correct)
            return (
              <div key={q.id} className="card p-4">
                <div className="flex items-start gap-2.5">
                  {ok ? <CheckCircle size={19} weight="fill" className="mt-0.5 shrink-0 text-success" /> : <XCircle size={19} weight="fill" className="mt-0.5 shrink-0 text-danger" />}
                  <div className="min-w-0">
                    <p className="text-[14px] font-bold text-ink">
                      {i + 1}. {q.text}
                    </p>
                    <div className="mt-2 space-y-1">
                      {q.options.map((o) => {
                        const isCorrect = q.correct.includes(o.id)
                        const isGiven = given.includes(o.id)
                        return (
                          <div
                            key={o.id}
                            className={cn(
                              'flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-[13px]',
                              isCorrect ? 'bg-success/10 font-semibold text-success' : isGiven ? 'bg-danger/10 font-semibold text-danger line-through' : 'text-muted',
                            )}
                          >
                            {isCorrect ? <Check size={13} weight="bold" /> : isGiven ? <XCircle size={13} weight="bold" /> : <span className="w-[13px]" />}
                            {o.text}
                          </div>
                        )
                      })}
                    </div>
                    {q.explanation && (
                      <p className="mt-2 flex items-start gap-1.5 rounded-lg bg-info/[0.07] px-2.5 py-1.5 text-[12px] text-info">
                        <Info size={14} weight="bold" className="mt-px shrink-0" /> {q.explanation}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      <div className="flex items-center justify-center gap-3">
        {passed ? (
          <Button onClick={onDone} arrow>
            Продолжить курс
          </Button>
        ) : canAttempt ? (
          <Button icon={<ArrowClockwise size={16} weight="bold" />} onClick={startAttempt}>
            Пройти заново
          </Button>
        ) : (
          <Button variant="ghost" onClick={onDone} icon={<ArrowRight size={16} weight="bold" />}>
            Вернуться к курсу
          </Button>
        )}
      </div>
    </div>
  )
}

function Meta({ value, label }: { value: React.ReactNode; label: string }) {
  return (
    <div className="rounded-2xl bg-black/[0.02] p-3 ring-1 ring-[color:var(--line)]">
      <p className="text-lg font-extrabold text-ink">{value}</p>
      <p className="text-[11px] font-semibold text-faint">{label}</p>
    </div>
  )
}

function arraysEqual(a: string[], b: string[]) {
  const x = [...a].sort()
  const y = [...b].sort()
  return x.length === y.length && x.every((v, i) => v === y[i])
}
