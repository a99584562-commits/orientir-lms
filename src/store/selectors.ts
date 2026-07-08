import { DEMO_NOW } from '../lib/utils'
import { scoreQuestion } from './store'
import type { Assignment, AssignmentStatus, Course, Department, Employee, TestBlock } from './types'

export function statusOf(a: Assignment, now = DEMO_NOW): AssignmentStatus {
  if (a.completedAt) return 'completed'
  const overdue = new Date(a.dueAt).getTime() < new Date(now).getTime()
  if (overdue) return 'overdue'
  const started = a.startedAt || a.blocks.some((b) => b.completed || b.attempts.length > 0)
  return started ? 'in_progress' : 'not_started'
}

export function progressPct(a: Assignment): number {
  if (a.blocks.length === 0) return 0
  return Math.round((a.blocks.filter((b) => b.completed).length / a.blocks.length) * 100)
}

export function completedBlocks(a: Assignment): number {
  return a.blocks.filter((b) => b.completed).length
}

/** Index of the first not-completed block (the "current" one). Falls back to last. */
export function currentBlockIndex(a: Assignment, course: Course): number {
  const idx = course.blocks.findIndex((b) => !a.blocks.find((bp) => bp.blockId === b.id)?.completed)
  return idx === -1 ? course.blocks.length - 1 : idx
}

/** A block is unlocked only when every previous block is completed. */
export function blockUnlocked(a: Assignment, course: Course, index: number): boolean {
  for (let i = 0; i < index; i++) {
    const b = course.blocks[i]
    if (!a.blocks.find((bp) => bp.blockId === b.id)?.completed) return false
  }
  return true
}

export function courseMinutes(course: Course): number {
  return course.blocks.reduce((sum, b) => sum + (b.kind === 'lesson' ? b.minutes : Math.max(2, b.questions.length)), 0)
}

export function blockCounts(course: Course) {
  return {
    lessons: course.blocks.filter((b) => b.kind === 'lesson').length,
    tests: course.blocks.filter((b) => b.kind === 'test').length,
  }
}

export const STATUS_META: Record<AssignmentStatus, { label: string; color: string; bg: string }> = {
  not_started: { label: 'Не начат', color: '#666a86', bg: 'rgba(102,106,134,0.12)' },
  in_progress: { label: 'В процессе', color: '#4b45d6', bg: 'rgba(99,91,255,0.12)' },
  completed: { label: 'Пройден', color: '#0a8f68', bg: 'rgba(16,185,129,0.14)' },
  overdue: { label: 'Просрочен', color: '#e11d48', bg: 'rgba(244,63,94,0.12)' },
}

export interface Analytics {
  total: number
  completed: number
  inProgress: number
  notStarted: number
  overdue: number
  completionRate: number
  avgScore: number
  perDept: { dept: Department; total: number; completed: number; rate: number }[]
  hardQuestions: { questionId: string; text: string; courseTitle: string; wrongRate: number; attempts: number }[]
  atRisk: { assignment: Assignment; employee: Employee; course: Course; progress: number; status: AssignmentStatus }[]
}

export function computeAnalytics(
  courses: Course[],
  employees: Employee[],
  assignments: Assignment[],
  departments: Department[],
): Analytics {
  const courseById = new Map(courses.map((c) => [c.id, c]))
  const empById = new Map(employees.map((e) => [e.id, e]))

  let completed = 0
  let inProgress = 0
  let notStarted = 0
  let overdue = 0

  const scores: number[] = []
  const atRisk: Analytics['atRisk'] = []

  for (const a of assignments) {
    const st = statusOf(a)
    if (st === 'completed') completed++
    else if (st === 'in_progress') inProgress++
    else if (st === 'overdue') overdue++
    else notStarted++

    for (const bp of a.blocks) {
      const last = bp.attempts[bp.attempts.length - 1]
      if (last) scores.push(last.score)
    }

    const course = courseById.get(a.courseId)
    const emp = empById.get(a.employeeId)
    if (!course || !emp) continue
    const daysLeft = Math.round((new Date(a.dueAt).getTime() - new Date(DEMO_NOW).getTime()) / 86_400_000)
    if (st === 'overdue' || (st !== 'completed' && daysLeft <= 3)) {
      atRisk.push({ assignment: a, employee: emp, course, progress: progressPct(a), status: st })
    }
  }

  // Hard questions — aggregate wrong-answer rate across all test attempts
  const qStat = new Map<string, { text: string; courseTitle: string; wrong: number; total: number }>()
  for (const a of assignments) {
    const course = courseById.get(a.courseId)
    if (!course) continue
    for (const bp of a.blocks) {
      const block = course.blocks.find((b) => b.id === bp.blockId)
      if (!block || block.kind !== 'test') continue
      const test = block as TestBlock
      for (const att of bp.attempts) {
        for (const q of test.questions) {
          const sel = att.answers[q.id]
          if (!sel) continue
          const rec = qStat.get(q.id) ?? { text: q.text, courseTitle: course.title, wrong: 0, total: 0 }
          rec.total++
          if (!scoreQuestion(q, sel)) rec.wrong++
          qStat.set(q.id, rec)
        }
      }
    }
  }
  const hardQuestions = [...qStat.entries()]
    .map(([questionId, r]) => ({
      questionId,
      text: r.text,
      courseTitle: r.courseTitle,
      wrongRate: r.total ? Math.round((r.wrong / r.total) * 100) : 0,
      attempts: r.total,
    }))
    .filter((q) => q.wrongRate > 0)
    .sort((a, b) => b.wrongRate - a.wrongRate)
    .slice(0, 5)

  const perDept = departments
    .map((dept) => {
      const list = assignments.filter((a) => courseById.get(a.courseId)?.departmentId === dept.id)
      const done = list.filter((a) => statusOf(a) === 'completed').length
      return { dept, total: list.length, completed: done, rate: list.length ? Math.round((done / list.length) * 100) : 0 }
    })
    .filter((d) => d.total > 0)
    .sort((a, b) => b.total - a.total)

  const total = assignments.length
  atRisk.sort((a, b) => (a.status === 'overdue' ? -1 : 0) - (b.status === 'overdue' ? -1 : 0))

  return {
    total,
    completed,
    inProgress,
    notStarted,
    overdue,
    completionRate: total ? Math.round((completed / total) * 100) : 0,
    avgScore: scores.length ? Math.round(scores.reduce((s, x) => s + x, 0) / scores.length) : 0,
    perDept,
    hardQuestions,
    atRisk,
  }
}
