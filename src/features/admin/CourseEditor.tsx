import { useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  Plus,
  BookOpen,
  Exam,
  TrashSimple,
  CaretUp,
  CaretDown,
  Gear,
  UserPlus,
  Star,
  Clock,
} from '@phosphor-icons/react'
import { useStore } from '../../store/store'
import { blockCounts, courseMinutes, statusOf } from '../../store/selectors'
import { Button, Chip, Field, IconButton, Toggle } from '../../components/ui'
import { Modal } from '../../components/Modal'
import { LessonEditor } from './LessonEditor'
import { TestEditor } from './TestEditor'
import { AssignModal } from './AssignModal'
import { cn, plural } from '../../lib/utils'
import type { Block } from '../../store/types'

const EMOJI = ['🚀', '🎯', '🛟', '🦺', '📘', '💡', '⚙️', '🤝', '📊', '🧭', '🔒', '🌱']

function SettingsModal({ open, onClose, courseId }: { open: boolean; onClose: () => void; courseId: string }) {
  const course = useStore((s) => s.courses.find((c) => c.id === courseId))!
  const departments = useStore((s) => s.departments)
  const updateCourse = useStore((s) => s.updateCourse)

  return (
    <Modal open={open} onClose={onClose} title="Настройки курса" footer={<Button size="sm" onClick={onClose}>Готово</Button>}>
      <div className="space-y-4">
        <Field label="Название">
          <input className="input" value={course.title} onChange={(e) => updateCourse(courseId, { title: e.target.value })} />
        </Field>
        <Field label="Описание">
          <textarea
            className="input min-h-[70px] resize-y"
            value={course.description}
            placeholder="Коротко о курсе — что сотрудник узнает"
            onChange={(e) => updateCourse(courseId, { description: e.target.value })}
          />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Подразделение">
            <select
              className="input appearance-none"
              value={course.departmentId}
              onChange={(e) => updateCourse(courseId, { departmentId: e.target.value })}
            >
              {departments.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Срок на прохождение, дней">
            <input
              type="number"
              min={1}
              className="input"
              value={course.durationDays}
              onChange={(e) => updateCourse(courseId, { durationDays: Math.max(1, +e.target.value || 1) })}
            />
          </Field>
        </div>
        <Field label="Иконка">
          <div className="flex flex-wrap gap-2">
            {EMOJI.map((e) => (
              <button
                key={e}
                onClick={() => updateCourse(courseId, { emoji: e })}
                className={cn(
                  'grid h-10 w-10 place-items-center rounded-xl text-xl ring-1 transition-all',
                  course.emoji === e ? 'bg-accent-soft ring-accent/40' : 'bg-black/[0.02] ring-[color:var(--line)] hover:bg-black/[0.04]',
                )}
              >
                {e}
              </button>
            ))}
          </div>
        </Field>
        <label className="flex cursor-pointer items-center justify-between rounded-2xl bg-black/[0.015] p-3.5 ring-1 ring-[color:var(--line)]">
          <span>
            <span className="block text-[13px] font-bold text-ink">Обязательный курс</span>
            <span className="block text-xs text-muted">Назначается автоматически при найме в подразделение</span>
          </span>
          <Toggle checked={course.mandatory} onChange={(v) => updateCourse(courseId, { mandatory: v })} />
        </label>
      </div>
    </Modal>
  )
}

function blockMeta(b: Block): string {
  if (b.kind === 'lesson') return `${b.minutes} мин · ${b.sections.length} ${plural(b.sections.length, 'блок', 'блока', 'блоков')}`
  return `${b.questions.length} ${plural(b.questions.length, 'вопрос', 'вопроса', 'вопросов')} · порог ${b.settings.passScore}%`
}

export function CourseEditor() {
  const { id = '' } = useParams()
  const navigate = useNavigate()
  const course = useStore((s) => s.courses.find((c) => c.id === id))
  const departments = useStore((s) => s.departments)
  const assignments = useStore((s) => s.assignments)
  const { addBlock, updateBlock, deleteBlock, moveBlock } = useStore()

  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [assignOpen, setAssignOpen] = useState(false)

  const stats = useMemo(() => {
    const list = assignments.filter((a) => a.courseId === id)
    return { assigned: list.length, completed: list.filter((a) => statusOf(a) === 'completed').length }
  }, [assignments, id])

  if (!course) {
    return (
      <div className="py-20 text-center">
        <p className="text-muted">Курс не найден.</p>
        <Link to="/admin" className="mt-3 inline-block font-bold text-accent-ink">
          ← К списку курсов
        </Link>
      </div>
    )
  }

  const selected = course.blocks.find((b) => b.id === selectedId) ?? course.blocks[0] ?? null
  const dept = departments.find((d) => d.id === course.departmentId)
  const { lessons, tests } = blockCounts(course)

  const add = (kind: Block['kind']) => setSelectedId(addBlock(course.id, kind))

  return (
    <>
      <Link to="/admin" className="mb-4 inline-flex items-center gap-1.5 text-[13px] font-bold text-muted transition-colors hover:text-ink">
        <ArrowLeft size={15} weight="bold" /> Все курсы
      </Link>

      {/* Hero */}
      <div className="card mb-6 overflow-hidden">
        <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 items-center gap-4">
            <div
              className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl text-3xl shadow-md"
              style={{ background: `linear-gradient(135deg, ${course.gradient[0]}, ${course.gradient[1]})` }}
            >
              {course.emoji}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <p className="text-[11px] font-bold uppercase tracking-wider text-accent-ink">{dept?.name}</p>
                {course.mandatory && (
                  <span className="chip bg-warning/12 text-warning">
                    <Star size={11} weight="fill" /> Обязательный
                  </span>
                )}
              </div>
              <h1 className="truncate text-xl font-extrabold tracking-tight text-ink sm:text-2xl">{course.title}</h1>
              <div className="mt-2 flex flex-wrap gap-1.5">
                <Chip><BookOpen size={13} weight="bold" /> {lessons} {plural(lessons, 'урок', 'урока', 'уроков')}</Chip>
                <Chip><Exam size={13} weight="bold" /> {tests} {plural(tests, 'тест', 'теста', 'тестов')}</Chip>
                <Chip><Clock size={13} weight="bold" /> ~{courseMinutes(course)} мин</Chip>
                {stats.assigned > 0 && <Chip tone="accent">Назначен {stats.assigned}, прошли {stats.completed}</Chip>}
              </div>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <Button variant="ghost" size="sm" icon={<Gear size={16} weight="bold" />} onClick={() => setSettingsOpen(true)}>
              Настроить
            </Button>
            <Button size="sm" icon={<UserPlus size={16} weight="bold" />} onClick={() => setAssignOpen(true)}>
              Назначить
            </Button>
          </div>
        </div>
      </div>

      {/* Two-pane editor */}
      <div className="grid gap-6 lg:grid-cols-[minmax(0,380px)_1fr]">
        {/* Structure */}
        <div className="space-y-3">
          <p className="px-1 text-[13px] font-bold text-ink">Структура курса</p>
          <div className="space-y-2">
            {course.blocks.map((b, i) => {
              const active = selected?.id === b.id
              return (
                <div
                  key={b.id}
                  onClick={() => setSelectedId(b.id)}
                  className={cn(
                    'group flex cursor-pointer items-center gap-3 rounded-2xl border bg-surface p-3 transition-all duration-300 ease-spring',
                    active ? 'border-accent/40 shadow-md ring-1 ring-accent/20' : 'border-[color:var(--line)] hover:border-accent/25',
                  )}
                >
                  <span className="grid h-6 w-6 shrink-0 place-items-center rounded-lg bg-black/[0.05] text-xs font-extrabold text-muted">
                    {i + 1}
                  </span>
                  <span
                    className={cn(
                      'grid h-9 w-9 shrink-0 place-items-center rounded-xl',
                      b.kind === 'lesson' ? 'bg-info/12 text-info' : 'bg-accent-soft text-accent-ink',
                    )}
                  >
                    {b.kind === 'lesson' ? <BookOpen size={17} weight="bold" /> : <Exam size={17} weight="bold" />}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[13px] font-bold text-ink">{b.title}</span>
                    <span className="block truncate text-[11px] text-muted">{blockMeta(b)}</span>
                  </span>
                  <span className="flex items-center gap-0.5 opacity-0 transition-opacity group-hover:opacity-100" onClick={(e) => e.stopPropagation()}>
                    <IconButton className="h-7 w-7" disabled={i === 0} onClick={() => moveBlock(course.id, b.id, -1)}>
                      <CaretUp size={12} weight="bold" />
                    </IconButton>
                    <IconButton className="h-7 w-7" disabled={i === course.blocks.length - 1} onClick={() => moveBlock(course.id, b.id, 1)}>
                      <CaretDown size={12} weight="bold" />
                    </IconButton>
                    <IconButton
                      className="h-7 w-7 hover:text-danger"
                      onClick={() => {
                        if (confirm('Удалить блок?')) {
                          deleteBlock(course.id, b.id)
                          if (selected?.id === b.id) setSelectedId(null)
                        }
                      }}
                    >
                      <TrashSimple size={12} weight="bold" />
                    </IconButton>
                  </span>
                </div>
              )
            })}
          </div>

          <div className="grid grid-cols-2 gap-2 pt-1">
            <button
              onClick={() => add('lesson')}
              className="flex items-center justify-center gap-2 rounded-2xl border border-dashed border-[color:var(--line)] py-3 text-[13px] font-bold text-muted transition-colors hover:border-info/40 hover:text-info"
            >
              <Plus size={15} weight="bold" /> Урок
            </button>
            <button
              onClick={() => add('test')}
              className="flex items-center justify-center gap-2 rounded-2xl border border-dashed border-[color:var(--line)] py-3 text-[13px] font-bold text-muted transition-colors hover:border-accent/40 hover:text-accent-ink"
            >
              <Plus size={15} weight="bold" /> Тест
            </button>
          </div>
        </div>

        {/* Editor pane */}
        <div className="card min-h-[400px] p-5">
          {selected ? (
            selected.kind === 'lesson' ? (
              <LessonEditor block={selected} onChange={(b) => updateBlock(course.id, selected.id, b)} />
            ) : (
              <TestEditor block={selected} onChange={(b) => updateBlock(course.id, selected.id, b)} />
            )
          ) : (
            <div className="flex h-full flex-col items-center justify-center py-16 text-center">
              <div className="mb-3 grid h-14 w-14 place-items-center rounded-2xl bg-accent-soft text-accent-ink">
                <Plus size={24} weight="bold" />
              </div>
              <p className="font-bold text-ink">Добавьте первый блок</p>
              <p className="mt-1 max-w-xs text-sm text-muted">Курс собирается из последовательных уроков и тестов между ними.</p>
            </div>
          )}
        </div>
      </div>

      <SettingsModal open={settingsOpen} onClose={() => setSettingsOpen(false)} courseId={course.id} />
      <AssignModal open={assignOpen} onClose={() => setAssignOpen(false)} fixed={{ type: 'course', courseId: course.id }} />
    </>
  )
}
