import { Plus, TrashSimple, Check } from '@phosphor-icons/react'
import type { Question, QuestionType, TestBlock } from '../../store/types'
import { Field, IconButton, Segmented, Toggle } from '../../components/ui'
import { uid, cn } from '../../lib/utils'

const TYPE_OPTS: { value: QuestionType; label: string }[] = [
  { value: 'single', label: 'Один ответ' },
  { value: 'multiple', label: 'Несколько' },
  { value: 'boolean', label: 'Да / Нет' },
]

export function TestEditor({ block, onChange }: { block: TestBlock; onChange: (b: TestBlock) => void }) {
  const patch = (p: Partial<TestBlock>) => onChange({ ...block, ...p })
  const setSettings = (p: Partial<TestBlock['settings']>) => patch({ settings: { ...block.settings, ...p } })
  const setQ = (qid: string, p: Partial<Question>) =>
    patch({ questions: block.questions.map((q) => (q.id === qid ? { ...q, ...p } : q)) })

  const addQuestion = () =>
    patch({
      questions: [
        ...block.questions,
        {
          id: uid('q'),
          type: 'single',
          text: '',
          options: [
            { id: uid('o'), text: '' },
            { id: uid('o'), text: '' },
          ],
          correct: [],
        },
      ],
    })

  const setType = (qid: string, type: QuestionType) => {
    const q = block.questions.find((x) => x.id === qid)!
    if (type === 'boolean') {
      setQ(qid, { type, options: [{ id: 'yes', text: 'Верно' }, { id: 'no', text: 'Неверно' }], correct: ['yes'] })
    } else {
      const options = q.options.length >= 2 && q.options[0].id !== 'yes' ? q.options : [
        { id: uid('o'), text: '' },
        { id: uid('o'), text: '' },
      ]
      setQ(qid, { type, options, correct: type === 'single' ? q.correct.slice(0, 1) : q.correct })
    }
  }

  const toggleCorrect = (q: Question, oid: string) => {
    if (q.type === 'multiple') {
      const set = new Set(q.correct)
      set.has(oid) ? set.delete(oid) : set.add(oid)
      setQ(q.id, { correct: [...set] })
    } else {
      setQ(q.id, { correct: [oid] })
    }
  }

  return (
    <div className="space-y-5">
      <Field label="Название теста">
        <input className="input" value={block.title} onChange={(e) => patch({ title: e.target.value })} />
      </Field>

      {/* Settings */}
      <div className="rounded-2xl bg-black/[0.015] p-4 ring-1 ring-[color:var(--line)]">
        <p className="mb-3 text-[13px] font-bold text-ink">Правила прохождения</p>
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Проходной балл, %">
            <input
              type="number"
              min={0}
              max={100}
              className="input"
              value={block.settings.passScore}
              onChange={(e) => setSettings({ passScore: Math.min(100, Math.max(0, +e.target.value || 0)) })}
            />
          </Field>
          <Field label="Попыток" hint="0 — без ограничений">
            <input
              type="number"
              min={0}
              className="input"
              value={block.settings.attempts}
              onChange={(e) => setSettings({ attempts: Math.max(0, +e.target.value || 0) })}
            />
          </Field>
          <Field label="Лимит, мин" hint="пусто — без лимита">
            <input
              type="number"
              min={0}
              className="input"
              value={block.settings.timeLimitMin ?? ''}
              onChange={(e) => setSettings({ timeLimitMin: e.target.value === '' ? null : Math.max(1, +e.target.value) })}
            />
          </Field>
        </div>
        <div className="mt-4 flex flex-wrap gap-x-8 gap-y-3">
          <label className="flex cursor-pointer items-center gap-2.5">
            <Toggle checked={block.settings.shuffle} onChange={(v) => setSettings({ shuffle: v })} />
            <span className="text-[13px] font-semibold text-ink">Перемешивать вопросы</span>
          </label>
          <label className="flex cursor-pointer items-center gap-2.5">
            <Toggle checked={block.settings.showAnswers} onChange={(v) => setSettings({ showAnswers: v })} />
            <span className="text-[13px] font-semibold text-ink">Показывать разбор ответов</span>
          </label>
        </div>
      </div>

      {/* Questions */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <p className="text-[13px] font-bold text-ink">Вопросы</p>
          <span className="text-xs text-faint">{block.questions.length}</span>
        </div>

        {block.questions.map((q, qi) => (
          <div key={q.id} className="rounded-2xl bg-black/[0.015] p-4 ring-1 ring-[color:var(--line)]">
            <div className="mb-3 flex items-center justify-between gap-2">
              <span className="grid h-6 w-6 place-items-center rounded-lg bg-accent-soft text-xs font-extrabold text-accent-ink">
                {qi + 1}
              </span>
              <Segmented value={q.type} onChange={(t) => setType(q.id, t)} options={TYPE_OPTS} />
              <IconButton
                className="h-8 w-8 hover:text-danger"
                onClick={() => patch({ questions: block.questions.filter((x) => x.id !== q.id) })}
              >
                <TrashSimple size={14} weight="bold" />
              </IconButton>
            </div>

            <textarea
              className="input mb-3 min-h-[52px] resize-y bg-surface font-semibold"
              placeholder="Текст вопроса"
              value={q.text}
              onChange={(e) => setQ(q.id, { text: e.target.value })}
            />

            <div className="space-y-2">
              {q.options.map((o) => {
                const correct = q.correct.includes(o.id)
                return (
                  <div key={o.id} className="flex items-center gap-2">
                    <button
                      onClick={() => toggleCorrect(q, o.id)}
                      title="Отметить верным"
                      className={cn(
                        'grid h-6 w-6 shrink-0 place-items-center ring-1 transition-all',
                        q.type === 'multiple' ? 'rounded-md' : 'rounded-full',
                        correct ? 'bg-success text-white ring-transparent' : 'bg-surface ring-[color:var(--line)] hover:ring-success/50',
                      )}
                    >
                      {correct && <Check size={13} weight="bold" />}
                    </button>
                    <input
                      className="input bg-surface"
                      placeholder="Вариант ответа"
                      value={o.text}
                      disabled={q.type === 'boolean'}
                      onChange={(e) => setQ(q.id, { options: q.options.map((x) => (x.id === o.id ? { ...x, text: e.target.value } : x)) })}
                    />
                    {q.type !== 'boolean' && q.options.length > 2 && (
                      <IconButton
                        className="h-8 w-8 hover:text-danger"
                        onClick={() =>
                          setQ(q.id, {
                            options: q.options.filter((x) => x.id !== o.id),
                            correct: q.correct.filter((c) => c !== o.id),
                          })
                        }
                      >
                        <TrashSimple size={13} weight="bold" />
                      </IconButton>
                    )}
                  </div>
                )
              })}
              {q.type !== 'boolean' && (
                <button
                  onClick={() => setQ(q.id, { options: [...q.options, { id: uid('o'), text: '' }] })}
                  className="inline-flex items-center gap-1.5 text-[13px] font-bold text-accent-ink hover:opacity-70"
                >
                  <Plus size={13} weight="bold" /> Добавить вариант
                </button>
              )}
            </div>

            <input
              className="input mt-3 bg-surface text-[13px]"
              placeholder="Пояснение к правильному ответу (необязательно)"
              value={q.explanation ?? ''}
              onChange={(e) => setQ(q.id, { explanation: e.target.value })}
            />
          </div>
        ))}

        <button
          onClick={addQuestion}
          className="flex w-full items-center justify-center gap-2 rounded-2xl border border-dashed border-[color:var(--line)] py-3 text-[13px] font-bold text-muted transition-colors hover:border-accent/40 hover:text-accent-ink"
        >
          <Plus size={15} weight="bold" /> Добавить вопрос
        </button>
      </div>
    </div>
  )
}
