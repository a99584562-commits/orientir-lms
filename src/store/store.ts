import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { uid, DEMO_NOW } from '../lib/utils'
import { assignments as seedAssignments, courses as seedCourses, departments as seedDepartments, employees as seedEmployees } from './seed'
import type { Assignment, Attempt, Block, Course, Department, Employee, Question, Role, TestBlock } from './types'

function clone<T>(v: T): T {
  return JSON.parse(JSON.stringify(v)) as T
}

function freshData() {
  return {
    departments: clone(seedDepartments),
    courses: clone(seedCourses),
    employees: clone(seedEmployees),
    assignments: clone(seedAssignments),
  }
}

export function scoreQuestion(q: Question, selected: string[]): boolean {
  const a = [...(selected ?? [])].sort()
  const b = [...q.correct].sort()
  return a.length === b.length && a.every((x, i) => x === b[i])
}

export function scoreTest(block: TestBlock, answers: Record<string, string[]>) {
  const total = block.questions.length
  const correct = block.questions.filter((q) => scoreQuestion(q, answers[q.id] ?? [])).length
  const score = total === 0 ? 0 : Math.round((correct / total) * 100)
  return { score, correct, total, passed: score >= block.settings.passScore }
}

interface AppState {
  departments: Department[]
  courses: Course[]
  employees: Employee[]
  assignments: Assignment[]

  role: Role
  currentEmployeeId: string

  setRole: (r: Role) => void
  setCurrentEmployee: (id: string) => void

  addCourse: (departmentId: string) => string
  updateCourse: (id: string, patch: Partial<Course>) => void
  deleteCourse: (id: string) => void
  duplicateCourse: (id: string) => string

  addBlock: (courseId: string, kind: Block['kind']) => string
  updateBlock: (courseId: string, blockId: string, block: Block) => void
  deleteBlock: (courseId: string, blockId: string) => void
  moveBlock: (courseId: string, blockId: string, dir: -1 | 1) => void

  addEmployee: (emp: Omit<Employee, 'id'>) => string
  assign: (employeeId: string, courseId: string) => void
  unassign: (assignmentId: string) => void

  completeLesson: (assignmentId: string, blockId: string) => void
  submitTest: (assignmentId: string, blockId: string, answers: Record<string, string[]>) => Attempt

  resetDemo: () => void
}

function recomputeCompletion(a: Assignment, course: Course): Assignment {
  const allDone = course.blocks.length > 0 && course.blocks.every((b) => a.blocks.find((bp) => bp.blockId === b.id)?.completed)
  return {
    ...a,
    startedAt: a.startedAt ?? DEMO_NOW,
    completedAt: allDone ? a.completedAt ?? DEMO_NOW : null,
  }
}

const emptyTest = (): TestBlock => ({
  id: uid('b'),
  kind: 'test',
  title: 'Новый тест',
  settings: { passScore: 80, attempts: 3, shuffle: true, showAnswers: true, timeLimitMin: null },
  questions: [
    {
      id: uid('q'),
      type: 'single',
      text: 'Новый вопрос',
      options: [
        { id: 'a', text: 'Вариант 1' },
        { id: 'b', text: 'Вариант 2' },
      ],
      correct: ['a'],
    },
  ],
})

export const useStore = create<AppState>()(
  persist(
    (set, get) => ({
      ...freshData(),
      role: 'admin',
      currentEmployeeId: 'e-anna',

      setRole: (role) => set({ role }),
      setCurrentEmployee: (currentEmployeeId) => set({ currentEmployeeId }),

      addCourse: (departmentId) => {
        const id = uid('c')
        const course: Course = {
          id,
          title: 'Новый курс',
          description: '',
          departmentId,
          emoji: '📘',
          gradient: ['#635BFF', '#9B7BFF'],
          mandatory: false,
          durationDays: 14,
          updatedAt: DEMO_NOW,
          blocks: [],
        }
        set((s) => ({ courses: [course, ...s.courses] }))
        return id
      },

      updateCourse: (id, patch) =>
        set((s) => ({
          courses: s.courses.map((c) => (c.id === id ? { ...c, ...patch, updatedAt: DEMO_NOW } : c)),
        })),

      deleteCourse: (id) =>
        set((s) => ({
          courses: s.courses.filter((c) => c.id !== id),
          assignments: s.assignments.filter((a) => a.courseId !== id),
        })),

      duplicateCourse: (id) => {
        const src = get().courses.find((c) => c.id === id)
        if (!src) return id
        const newId = uid('c')
        const copy: Course = clone({ ...src, id: newId, title: src.title + ' (копия)', updatedAt: DEMO_NOW })
        set((s) => ({ courses: [copy, ...s.courses] }))
        return newId
      },

      addBlock: (courseId, kind) => {
        const block: Block =
          kind === 'lesson'
            ? { id: uid('b'), kind: 'lesson', title: 'Новый урок', minutes: 5, sections: [{ id: uid('s'), kind: 'text', title: '', body: '' }] }
            : emptyTest()
        set((s) => ({
          courses: s.courses.map((c) =>
            c.id === courseId ? { ...c, blocks: [...c.blocks, block], updatedAt: DEMO_NOW } : c,
          ),
        }))
        return block.id
      },

      updateBlock: (courseId, blockId, block) =>
        set((s) => ({
          courses: s.courses.map((c) =>
            c.id === courseId
              ? { ...c, blocks: c.blocks.map((b) => (b.id === blockId ? block : b)), updatedAt: DEMO_NOW }
              : c,
          ),
        })),

      deleteBlock: (courseId, blockId) =>
        set((s) => ({
          courses: s.courses.map((c) =>
            c.id === courseId ? { ...c, blocks: c.blocks.filter((b) => b.id !== blockId), updatedAt: DEMO_NOW } : c,
          ),
        })),

      moveBlock: (courseId, blockId, dir) =>
        set((s) => ({
          courses: s.courses.map((c) => {
            if (c.id !== courseId) return c
            const idx = c.blocks.findIndex((b) => b.id === blockId)
            const to = idx + dir
            if (idx < 0 || to < 0 || to >= c.blocks.length) return c
            const blocks = [...c.blocks]
            ;[blocks[idx], blocks[to]] = [blocks[to], blocks[idx]]
            return { ...c, blocks, updatedAt: DEMO_NOW }
          }),
        })),

      addEmployee: (emp) => {
        const id = uid('e')
        set((s) => ({ employees: [{ ...emp, id }, ...s.employees] }))
        return id
      },

      assign: (employeeId, courseId) => {
        const state = get()
        if (state.assignments.some((a) => a.employeeId === employeeId && a.courseId === courseId)) return
        const course = state.courses.find((c) => c.id === courseId)
        if (!course) return
        const due = new Date(new Date(DEMO_NOW).getTime() + course.durationDays * 86_400_000).toISOString()
        const a: Assignment = {
          id: uid('as'),
          employeeId,
          courseId,
          assignedAt: DEMO_NOW,
          dueAt: due,
          startedAt: null,
          completedAt: null,
          blocks: course.blocks.map((b) => ({ blockId: b.id, completed: false, attempts: [] })),
        }
        set((s) => ({ assignments: [...s.assignments, a] }))
      },

      unassign: (assignmentId) =>
        set((s) => ({ assignments: s.assignments.filter((a) => a.id !== assignmentId) })),

      completeLesson: (assignmentId, blockId) =>
        set((s) => ({
          assignments: s.assignments.map((a) => {
            if (a.id !== assignmentId) return a
            const course = s.courses.find((c) => c.id === a.courseId)!
            const blocks = a.blocks.map((bp) => (bp.blockId === blockId ? { ...bp, completed: true } : bp))
            return recomputeCompletion({ ...a, blocks }, course)
          }),
        })),

      submitTest: (assignmentId, blockId, answers) => {
        const state = get()
        const a = state.assignments.find((x) => x.id === assignmentId)!
        const course = state.courses.find((c) => c.id === a.courseId)!
        const block = course.blocks.find((b) => b.id === blockId) as TestBlock
        const { score, passed } = scoreTest(block, answers)
        const attempt: Attempt = { at: DEMO_NOW, score, passed, answers }
        set((s) => ({
          assignments: s.assignments.map((x) => {
            if (x.id !== assignmentId) return x
            const blocks = x.blocks.map((bp) =>
              bp.blockId === blockId
                ? { ...bp, attempts: [...bp.attempts, attempt], completed: bp.completed || passed }
                : bp,
            )
            return recomputeCompletion({ ...x, blocks }, course)
          }),
        }))
        return attempt
      },

      resetDemo: () => set({ ...freshData(), role: 'admin', currentEmployeeId: 'e-anna' }),
    }),
    {
      name: 'orientir-lms-v1',
      version: 1,
    },
  ),
)
