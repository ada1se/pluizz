import type { QuizLang } from '@/types/quiz'

export const UI_TEXT = {
  en: {
    questions: 'questions',
    loading: 'Loading questions...',
    loadError: 'Failed to load questions.',
    start: 'Start',
    repeat: 'Repeat',
    home: 'Home',
    mistakes: 'Mistakes',
    practiceMistakes: 'Practice mistakes',
    noTranslation: 'Russian translation for this subject is not available yet.',
  },
  ru: {
    questions: 'вопросов',
    loading: 'Загрузка вопросов...',
    loadError: 'Не удалось загрузить вопросы.',
    start: 'Начать',
    repeat: 'Повторить',
    home: 'Домой',
    mistakes: 'Ошибки',
    practiceMistakes: 'Работа над ошибками',
    noTranslation: 'Русский перевод для этого предмета пока недоступен.',
  },
} satisfies Record<QuizLang, Record<string, string>>
