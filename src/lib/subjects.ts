import type {
  QuizLang,
  RawQuestion,
  SubjectCode,
  SubjectMeta,
  TranslatedQuestion,
} from '@/types/quiz'

export const SUBJECTS: SubjectMeta[] = [
  {
    code: '021',
    shortLabel: '021 Systems',
    title: '021 Airframe, Systems & Power Plant',
    totalQuestions: 2115,
  },
  {
    code: '032',
    shortLabel: '032 Perf',
    title: '032 Performance',
    totalQuestions: 1491,
  },
  {
    code: '033',
    shortLabel: '033 Flight Plan',
    title: '033 Flight Planning & Monitoring',
    totalQuestions: 1595,
  },
  {
    code: '040',
    shortLabel: '040 Human',
    title: '040 Human Performance & Limitations',
    totalQuestions: 1592,
  },
  {
    code: '061',
    shortLabel: '061 Gen Nav',
    title: '061 General Navigation',
    totalQuestions: 1582,
  },
  {
    code: '090',
    shortLabel: '090 Comms',
    title: '090 Communications',
    totalQuestions: 1212,
  },
]

const SUBJECT_LOADERS: Record<SubjectCode, () => Promise<{ default: RawQuestion[] }>> = {
  '021': () => import('@/data/021.json'),
  '032': () => import('@/data/032.json'),
  '033': () => import('@/data/033.json'),
  '040': () => import('@/data/040.json'),
  '061': () => import('@/data/061.json'),
  '090': () => import('@/data/090.json'),
}

// Russian translations are discovered at build time; subjects without a file fall back to English.
const RU_LOADERS = import.meta.glob<{ default: TranslatedQuestion[] }>('../data/*.ru.json')

export function hasTranslation(code: SubjectCode, lang: QuizLang): boolean {
  if (lang === 'en') return true
  return `../data/${code}.ru.json` in RU_LOADERS
}

export async function loadSubjectQuestions(code: SubjectCode): Promise<RawQuestion[]> {
  const mod = await SUBJECT_LOADERS[code]()
  return mod.default
}

export async function loadSubjectTranslation(
  code: SubjectCode,
): Promise<Map<number, TranslatedQuestion> | null> {
  const loader = RU_LOADERS[`../data/${code}.ru.json`]
  if (!loader) return null
  const mod = await loader()
  return new Map(mod.default.map((item) => [item.id, item]))
}
