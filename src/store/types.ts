export type Role = 'admin' | 'learner'

export type QuestionType = 'single' | 'multiple' | 'boolean'

export interface QOption {
  id: string
  text: string
}

export interface Question {
  id: string
  type: QuestionType
  text: string
  options: QOption[]
  correct: string[]
  explanation?: string
}

export interface TestSettings {
  passScore: number // проходной балл, %
  attempts: number // 0 = без ограничений
  shuffle: boolean
  showAnswers: boolean
  timeLimitMin: number | null
}

export type SectionKind = 'text' | 'callout' | 'list' | 'quote' | 'video' | 'image'

export interface LessonSection {
  id: string
  kind: SectionKind
  title?: string
  body: string
  items?: string[]
  url?: string // видео (YouTube/Vimeo/.mp4) или картинка (URL или data:)
  caption?: string // подпись под медиа
}

export interface LessonBlock {
  id: string
  kind: 'lesson'
  title: string
  minutes: number
  sections: LessonSection[]
}

export interface TestBlock {
  id: string
  kind: 'test'
  title: string
  settings: TestSettings
  questions: Question[]
}

export type Block = LessonBlock | TestBlock

export interface Course {
  id: string
  title: string
  description: string
  departmentId: string
  emoji: string
  gradient: [string, string]
  mandatory: boolean
  durationDays: number
  updatedAt: string
  blocks: Block[]
}

export interface Department {
  id: string
  name: string
}

export interface Employee {
  id: string
  name: string
  position: string
  departmentId: string
  email: string
  hiredAt: string
  isNew: boolean
}

export type AssignmentStatus = 'not_started' | 'in_progress' | 'completed' | 'overdue'

export interface Attempt {
  at: string
  score: number
  passed: boolean
  answers: Record<string, string[]>
}

export interface BlockProgress {
  blockId: string
  completed: boolean
  attempts: Attempt[]
}

export interface Assignment {
  id: string
  employeeId: string
  courseId: string
  assignedAt: string
  dueAt: string
  startedAt: string | null
  completedAt: string | null
  blocks: BlockProgress[]
}
