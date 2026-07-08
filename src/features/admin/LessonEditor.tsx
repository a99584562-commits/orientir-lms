import { Plus, TextT, Quotes, ListBullets, Lightbulb, TrashSimple, CaretUp, CaretDown } from '@phosphor-icons/react'
import type { LessonBlock, LessonSection, SectionKind } from '../../store/types'
import { Field, IconButton } from '../../components/ui'
import { uid, cn } from '../../lib/utils'

const KINDS: { kind: SectionKind; label: string; icon: any }[] = [
  { kind: 'text', label: 'Текст', icon: TextT },
  { kind: 'callout', label: 'Акцент', icon: Lightbulb },
  { kind: 'list', label: 'Список', icon: ListBullets },
  { kind: 'quote', label: 'Цитата', icon: Quotes },
]

export function LessonEditor({ block, onChange }: { block: LessonBlock; onChange: (b: LessonBlock) => void }) {
  const patch = (p: Partial<LessonBlock>) => onChange({ ...block, ...p })
  const setSection = (id: string, p: Partial<LessonSection>) =>
    patch({ sections: block.sections.map((s) => (s.id === id ? { ...s, ...p } : s)) })
  const addSection = () =>
    patch({ sections: [...block.sections, { id: uid('s'), kind: 'text', title: '', body: '' }] })
  const removeSection = (id: string) => patch({ sections: block.sections.filter((s) => s.id !== id) })
  const move = (id: string, dir: -1 | 1) => {
    const i = block.sections.findIndex((s) => s.id === id)
    const to = i + dir
    if (to < 0 || to >= block.sections.length) return
    const sections = [...block.sections]
    ;[sections[i], sections[to]] = [sections[to], sections[i]]
    patch({ sections })
  }

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-[1fr_140px]">
        <Field label="Название урока">
          <input className="input" value={block.title} onChange={(e) => patch({ title: e.target.value })} />
        </Field>
        <Field label="Время, мин">
          <input
            type="number"
            min={1}
            className="input"
            value={block.minutes}
            onChange={(e) => patch({ minutes: Math.max(1, +e.target.value || 1) })}
          />
        </Field>
      </div>

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <p className="text-[13px] font-bold text-ink">Содержимое</p>
          <span className="text-xs text-faint">{block.sections.length} блоков</span>
        </div>

        {block.sections.map((s, i) => (
          <div key={s.id} className="rounded-2xl bg-black/[0.015] p-3.5 ring-1 ring-[color:var(--line)]">
            <div className="mb-3 flex items-center justify-between gap-2">
              <div className="flex flex-wrap gap-1">
                {KINDS.map((k) => (
                  <button
                    key={k.kind}
                    onClick={() => setSection(s.id, { kind: k.kind, items: k.kind === 'list' ? s.items ?? [''] : s.items })}
                    className={cn(
                      'inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-all',
                      s.kind === k.kind ? 'bg-accent-soft text-accent-ink' : 'text-muted hover:bg-black/[0.03]',
                    )}
                  >
                    <k.icon size={14} weight="bold" /> {k.label}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-1">
                <IconButton className="h-7 w-7" disabled={i === 0} onClick={() => move(s.id, -1)}>
                  <CaretUp size={13} weight="bold" />
                </IconButton>
                <IconButton className="h-7 w-7" disabled={i === block.sections.length - 1} onClick={() => move(s.id, 1)}>
                  <CaretDown size={13} weight="bold" />
                </IconButton>
                <IconButton className="h-7 w-7 hover:text-danger" onClick={() => removeSection(s.id)}>
                  <TrashSimple size={13} weight="bold" />
                </IconButton>
              </div>
            </div>

            {s.kind !== 'quote' && (
              <input
                className="input mb-2 bg-surface font-semibold"
                placeholder="Заголовок (необязательно)"
                value={s.title ?? ''}
                onChange={(e) => setSection(s.id, { title: e.target.value })}
              />
            )}

            {s.kind === 'list' ? (
              <div className="space-y-2">
                {(s.items ?? []).map((it, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                    <input
                      className="input bg-surface"
                      value={it}
                      placeholder={`Пункт ${idx + 1}`}
                      onChange={(e) => {
                        const items = [...(s.items ?? [])]
                        items[idx] = e.target.value
                        setSection(s.id, { items })
                      }}
                    />
                    <IconButton
                      className="h-8 w-8 hover:text-danger"
                      onClick={() => setSection(s.id, { items: (s.items ?? []).filter((_, x) => x !== idx) })}
                    >
                      <TrashSimple size={13} weight="bold" />
                    </IconButton>
                  </div>
                ))}
                <button
                  onClick={() => setSection(s.id, { items: [...(s.items ?? []), ''] })}
                  className="inline-flex items-center gap-1.5 text-[13px] font-bold text-accent-ink hover:opacity-70"
                >
                  <Plus size={13} weight="bold" /> Добавить пункт
                </button>
              </div>
            ) : (
              <textarea
                className="input min-h-[84px] resize-y bg-surface leading-relaxed"
                placeholder={s.kind === 'quote' ? 'Текст цитаты…' : 'Текст блока…'}
                value={s.body}
                onChange={(e) => setSection(s.id, { body: e.target.value })}
              />
            )}
          </div>
        ))}

        <button
          onClick={addSection}
          className="flex w-full items-center justify-center gap-2 rounded-2xl border border-dashed border-[color:var(--line)] py-3 text-[13px] font-bold text-muted transition-colors hover:border-accent/40 hover:text-accent-ink"
        >
          <Plus size={15} weight="bold" /> Добавить блок содержимого
        </button>
      </div>
    </div>
  )
}
