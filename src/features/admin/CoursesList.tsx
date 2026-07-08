import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus, Copy, TrashSimple, BookOpen, Exam, Clock, Star } from '@phosphor-icons/react'
import { useStore } from '../../store/store'
import { blockCounts, courseMinutes, statusOf } from '../../store/selectors'
import { Avatar, Button, Chip, Field, IconButton, SectionHeader } from '../../components/ui'
import { Modal } from '../../components/Modal'
import { cn, plural } from '../../lib/utils'

const EMOJI = ['🚀', '🎯', '🛟', '🦺', '📘', '💡', '⚙️', '🤝', '📊', '🧭', '🔒', '🌱']

function NewCourseModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const departments = useStore((s) => s.departments)
  const addCourse = useStore((s) => s.addCourse)
  const updateCourse = useStore((s) => s.updateCourse)
  const navigate = useNavigate()
  const [title, setTitle] = useState('')
  const [dept, setDept] = useState(departments[0]?.id ?? '')
  const [emoji, setEmoji] = useState('📘')

  const create = () => {
    const id = addCourse(dept)
    updateCourse(id, { title: title.trim() || 'Новый курс', emoji })
    onClose()
    navigate(`/admin/course/${id}`)
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Новый курс"
      subtitle="Задайте основу — блоки добавите в редакторе"
      footer={
        <>
          <Button variant="ghost" size="sm" onClick={onClose}>
            Отмена
          </Button>
          <Button size="sm" onClick={create} arrow>
            Создать и открыть
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <Field label="Название курса">
          <input autoFocus className="input" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Напр. Онбординг новичка" />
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
        <Field label="Иконка">
          <div className="flex flex-wrap gap-2">
            {EMOJI.map((e) => (
              <button
                key={e}
                onClick={() => setEmoji(e)}
                className={cn(
                  'grid h-10 w-10 place-items-center rounded-xl text-xl ring-1 transition-all',
                  emoji === e ? 'bg-accent-soft ring-accent/40' : 'bg-black/[0.02] ring-[color:var(--line)] hover:bg-black/[0.04]',
                )}
              >
                {e}
              </button>
            ))}
          </div>
        </Field>
      </div>
    </Modal>
  )
}

function CourseCard({ id, index }: { id: string; index: number }) {
  const course = useStore((s) => s.courses.find((c) => c.id === id))!
  const assignments = useStore((s) => s.assignments)
  const employees = useStore((s) => s.employees)
  const departments = useStore((s) => s.departments)
  const duplicateCourse = useStore((s) => s.duplicateCourse)
  const deleteCourse = useStore((s) => s.deleteCourse)
  const navigate = useNavigate()

  const { lessons, tests } = blockCounts(course)
  const dept = departments.find((d) => d.id === course.departmentId)
  const stats = useMemo(() => {
    const list = assignments.filter((a) => a.courseId === id)
    const completed = list.filter((a) => statusOf(a) === 'completed').length
    return { assigned: list.length, completed, learners: list.map((a) => a.employeeId) }
  }, [assignments, id])

  const avatars = stats.learners.slice(0, 4).map((eid) => employees.find((e) => e.id === eid)!).filter(Boolean)

  return (
    <div
      onClick={() => navigate(`/admin/course/${id}`)}
      className="group card animate-fade-up cursor-pointer overflow-hidden transition-all duration-300 ease-spring hover:-translate-y-1 hover:shadow-lg"
      style={{ animationDelay: `${index * 60}ms` }}
    >
      {/* cover */}
      <div className="relative h-28 overflow-hidden" style={{ background: `linear-gradient(135deg, ${course.gradient[0]}, ${course.gradient[1]})` }}>
        <div className="absolute -right-6 -top-10 h-32 w-32 rounded-full border-[14px] border-white/15" />
        <div className="absolute right-6 bottom-4 h-10 w-10 rounded-full bg-white/15" />
        <span className="absolute left-5 top-5 text-4xl drop-shadow-sm">{course.emoji}</span>
        {course.mandatory && (
          <span className="chip absolute right-4 top-4 bg-white/25 text-white backdrop-blur-sm">
            <Star size={12} weight="fill" /> Обязательный
          </span>
        )}
        <div className="absolute right-3 bottom-3 flex gap-1.5 opacity-0 transition-opacity group-hover:opacity-100" onClick={(e) => e.stopPropagation()}>
          <IconButton
            className="bg-white/85 ring-0 backdrop-blur-sm hover:bg-white"
            title="Дублировать"
            onClick={() => navigate(`/admin/course/${duplicateCourse(id)}`)}
          >
            <Copy size={15} weight="bold" />
          </IconButton>
          <IconButton
            className="bg-white/85 ring-0 backdrop-blur-sm hover:bg-white hover:text-danger"
            title="Удалить"
            onClick={() => confirm(`Удалить курс «${course.title}»?`) && deleteCourse(id)}
          >
            <TrashSimple size={15} weight="bold" />
          </IconButton>
        </div>
      </div>

      {/* body */}
      <div className="p-5">
        <p className="text-[11px] font-bold uppercase tracking-wider text-accent-ink">{dept?.name}</p>
        <h3 className="mt-1 line-clamp-2 text-[17px] font-extrabold leading-snug tracking-tight text-ink">{course.title}</h3>

        <div className="mt-3 flex flex-wrap gap-1.5">
          <Chip><BookOpen size={13} weight="bold" /> {lessons} {plural(lessons, 'урок', 'урока', 'уроков')}</Chip>
          <Chip><Exam size={13} weight="bold" /> {tests} {plural(tests, 'тест', 'теста', 'тестов')}</Chip>
          <Chip><Clock size={13} weight="bold" /> ~{courseMinutes(course)} мин</Chip>
        </div>

        <div className="mt-4 flex items-center justify-between border-t border-[color:var(--line)] pt-4">
          <div className="flex items-center gap-2">
            {avatars.length > 0 ? (
              <>
                <div className="flex -space-x-2">
                  {avatars.map((e) => (
                    <div key={e.id} className="rounded-full ring-2 ring-surface">
                      <Avatar name={e.name} size={26} />
                    </div>
                  ))}
                </div>
                <span className="text-xs font-semibold text-muted">
                  {stats.assigned} {plural(stats.assigned, 'сотрудник', 'сотрудника', 'сотрудников')}
                </span>
              </>
            ) : (
              <span className="text-xs font-semibold text-faint">Ещё не назначен</span>
            )}
          </div>
          {stats.assigned > 0 && (
            <span className="text-xs font-bold text-ink">
              {Math.round((stats.completed / stats.assigned) * 100)}%<span className="font-medium text-faint"> прошли</span>
            </span>
          )}
        </div>
      </div>
    </div>
  )
}

export function CoursesList() {
  const courses = useStore((s) => s.courses)
  const departments = useStore((s) => s.departments)
  const [dept, setDept] = useState<string>('all')
  const [creating, setCreating] = useState(false)

  const filtered = dept === 'all' ? courses : courses.filter((c) => c.departmentId === dept)
  const usedDepts = departments.filter((d) => courses.some((c) => c.departmentId === d.id))

  return (
    <>
      <SectionHeader
        eyebrow="Конструктор"
        title="Базы знаний и курсы"
        subtitle="Собирайте последовательные блоки с уроками и тестами, назначайте сотрудникам и следите за прохождением."
        action={
          <Button icon={<Plus size={17} weight="bold" />} onClick={() => setCreating(true)}>
            Новый курс
          </Button>
        }
      />

      <div className="mb-6 flex flex-wrap gap-2">
        <FilterChip active={dept === 'all'} onClick={() => setDept('all')}>
          Все · {courses.length}
        </FilterChip>
        {usedDepts.map((d) => (
          <FilterChip key={d.id} active={dept === d.id} onClick={() => setDept(d.id)}>
            {d.name}
          </FilterChip>
        ))}
      </div>

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {filtered.map((c, i) => (
          <CourseCard key={c.id} id={c.id} index={i} />
        ))}
      </div>

      <NewCourseModal open={creating} onClose={() => setCreating(false)} />
    </>
  )
}

function FilterChip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      className={cn(
        'rounded-full px-4 py-1.5 text-[13px] font-semibold transition-all ring-1',
        active ? 'bg-ink text-white ring-transparent' : 'bg-surface text-muted ring-[color:var(--line)] hover:text-ink',
      )}
    >
      {children}
    </button>
  )
}
