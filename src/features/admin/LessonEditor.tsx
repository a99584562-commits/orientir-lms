import { useState } from 'react'
import {
  Plus,
  TextT,
  Quotes,
  ListBullets,
  Lightbulb,
  TrashSimple,
  CaretUp,
  CaretDown,
  VideoCamera,
  Image as ImageIcon,
  UploadSimple,
  CircleNotch,
} from '@phosphor-icons/react'
import type { LessonBlock, LessonSection, SectionKind } from '../../store/types'
import { Field, IconButton } from '../../components/ui'
import { VideoFrame } from '../../components/Media'
import { uid, cn, fileToScaledDataURL } from '../../lib/utils'

const KINDS: { kind: SectionKind; label: string; icon: any }[] = [
  { kind: 'text', label: 'Текст', icon: TextT },
  { kind: 'callout', label: 'Акцент', icon: Lightbulb },
  { kind: 'list', label: 'Список', icon: ListBullets },
  { kind: 'quote', label: 'Цитата', icon: Quotes },
  { kind: 'video', label: 'Видео', icon: VideoCamera },
  { kind: 'image', label: 'Картинка', icon: ImageIcon },
]

export function LessonEditor({ block, onChange }: { block: LessonBlock; onChange: (b: LessonBlock) => void }) {
  const [busyId, setBusyId] = useState<string | null>(null)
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

  const onUpload = async (id: string, file?: File | null) => {
    if (!file) return
    setBusyId(id)
    try {
      const url = await fileToScaledDataURL(file)
      setSection(id, { url })
    } catch {
      alert('Не удалось загрузить изображение')
    } finally {
      setBusyId(null)
    }
  }

  const hasTitle = (k: SectionKind) => k !== 'quote'
  const hasBody = (k: SectionKind) => k === 'text' || k === 'callout' || k === 'quote'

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

            {hasTitle(s.kind) && (
              <input
                className="input mb-2 bg-surface font-semibold"
                placeholder="Заголовок (необязательно)"
                value={s.title ?? ''}
                onChange={(e) => setSection(s.id, { title: e.target.value })}
              />
            )}

            {hasBody(s.kind) && (
              <textarea
                className="input min-h-[84px] resize-y bg-surface leading-relaxed"
                placeholder={s.kind === 'quote' ? 'Текст цитаты…' : 'Текст блока…'}
                value={s.body}
                onChange={(e) => setSection(s.id, { body: e.target.value })}
              />
            )}

            {s.kind === 'list' && (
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
            )}

            {s.kind === 'video' && (
              <div className="space-y-2">
                <input
                  className="input bg-surface"
                  placeholder="Ссылка на видео: YouTube, Vimeo или .mp4"
                  value={s.url ?? ''}
                  onChange={(e) => setSection(s.id, { url: e.target.value })}
                />
                {s.url && (
                  <div className="aspect-video overflow-hidden rounded-xl bg-black ring-1 ring-[color:var(--line)]">
                    <VideoFrame url={s.url} />
                  </div>
                )}
                <input
                  className="input bg-surface text-[13px]"
                  placeholder="Подпись (необязательно)"
                  value={s.caption ?? ''}
                  onChange={(e) => setSection(s.id, { caption: e.target.value })}
                />
                <p className="text-xs text-faint">Вставьте ссылку с YouTube / Vimeo или прямую ссылку на .mp4</p>
              </div>
            )}

            {s.kind === 'image' && (
              <div className="space-y-2">
                {s.url ? (
                  <div className="relative overflow-hidden rounded-xl ring-1 ring-[color:var(--line)]">
                    <img src={s.url} alt="" className="max-h-72 w-full bg-black/[0.02] object-contain" />
                    <button
                      onClick={() => setSection(s.id, { url: '' })}
                      className="absolute right-2 top-2 grid h-8 w-8 place-items-center rounded-full bg-black/55 text-white backdrop-blur-sm transition-colors hover:bg-black/75"
                    >
                      <TrashSimple size={14} weight="bold" />
                    </button>
                  </div>
                ) : (
                  <label className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-[color:var(--line)] bg-surface py-8 transition-colors hover:border-accent/40">
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => onUpload(s.id, e.target.files?.[0])}
                    />
                    {busyId === s.id ? (
                      <CircleNotch size={22} weight="bold" className="animate-spin text-accent-ink" />
                    ) : (
                      <UploadSimple size={22} weight="bold" className="text-accent-ink" />
                    )}
                    <span className="text-[13px] font-bold text-ink">Загрузить изображение или скриншот</span>
                    <span className="text-xs text-faint">PNG, JPG — сожмём автоматически</span>
                  </label>
                )}
                {!(s.url ?? '').startsWith('data:') && (
                  <input
                    className="input bg-surface"
                    placeholder="или вставьте URL картинки"
                    value={s.url ?? ''}
                    onChange={(e) => setSection(s.id, { url: e.target.value })}
                  />
                )}
                <input
                  className="input bg-surface text-[13px]"
                  placeholder="Подпись (необязательно)"
                  value={s.caption ?? ''}
                  onChange={(e) => setSection(s.id, { caption: e.target.value })}
                />
              </div>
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
