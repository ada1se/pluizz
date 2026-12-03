export type QuizLang = 'en' | 'ru'

export interface RawQuestion {
  id: number
  question: string
  options: string[]
  correctIndex: number
}

export interface TranslatedQuestion {
  id: number
  question: string
  options: string[]
}

export interface QuizQuestion {
  id: number
  question: string
  options: string[]
  optionOrder: number[]
  correctIndex: number
}

export interface QuizAnswerRecord {
  question: QuizQuestion
  selectedIndex: number
  isCorrect: boolean
}

export type SubjectCode = '021' | '032' | '033' | '040' | '061' | '090'

export interface SubjectMeta {
  code: SubjectCode
  shortLabel: string
  title: string
  totalQuestions: number
}
