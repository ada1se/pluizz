import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronDown,
  ChevronUp,
  Home,
  RotateCcw,
  X,
} from 'lucide-react'
import { LangToggle } from '@/components/LangToggle'
import { RichContent } from '@/components/RichContent'
import { Button } from '@/components/ui/button'
import { UI_TEXT } from '@/lib/i18n'
import { getQuestionChunks, prepareQuizSession } from '@/lib/quiz'
import {
  hasTranslation,
  loadSubjectQuestions,
  loadSubjectTranslation,
  SUBJECTS,
} from '@/lib/subjects'
import { cn } from '@/lib/utils'
import type {
  QuizAnswerRecord,
  QuizLang,
  QuizQuestion,
  RawQuestion,
  SubjectCode,
  TranslatedQuestion,
} from '@/types/quiz'

type Stage = 'start' | 'quiz' | 'result'
type TranslationMap = Map<number, TranslatedQuestion>

const DELAY_OPTIONS = [1, 2, 3, 5, 10] as const
const LANG_STORAGE_KEY = 'pluizz-lang'

function readStoredLang(): QuizLang {
  try {
    return window.localStorage.getItem(LANG_STORAGE_KEY) === 'ru' ? 'ru' : 'en'
  } catch {
    return 'en'
  }
}

export function App() {
  const [stage, setStage] = useState<Stage>('start')
  const [lang, setLang] = useState<QuizLang>(readStoredLang)
  const [selectedSubjectCode, setSelectedSubjectCode] = useState<SubjectCode>('021')
  const [subjectCache, setSubjectCache] = useState<Partial<Record<SubjectCode, RawQuestion[]>>>({})
  const [translationCache, setTranslationCache] = useState<
    Partial<Record<SubjectCode, TranslationMap>>
  >({})
  const [failedSubject, setFailedSubject] = useState<SubjectCode | null>(null)

  const [selectedChunkId, setSelectedChunkId] = useState<number>(0)
  const [delaySeconds, setDelaySeconds] = useState<number>(2)
  const [questions, setQuestions] = useState<QuizQuestion[]>([])
  const [currentIndex, setCurrentIndex] = useState(0)
  const [furthestIndex, setFurthestIndex] = useState(0)
  const [recordsByIndex, setRecordsByIndex] = useState<Record<number, QuizAnswerRecord>>({})
  const [showMistakes, setShowMistakes] = useState(false)

  const t = UI_TEXT[lang]
  const activeSubject =
    SUBJECTS.find((subject) => subject.code === selectedSubjectCode) ?? SUBJECTS[0]

  const changeLang = useCallback((next: QuizLang) => {
    setLang(next)
    try {
      window.localStorage.setItem(LANG_STORAGE_KEY, next)
    } catch {
      // Storage may be unavailable (private mode); language still switches for this session.
    }
  }, [])

  useEffect(() => {
    if (subjectCache[selectedSubjectCode]) return

    let cancelled = false

    loadSubjectQuestions(selectedSubjectCode)
      .then((data) => {
        if (cancelled) return
        setFailedSubject((prev) => (prev === selectedSubjectCode ? null : prev))
        setSubjectCache((prev) => ({ ...prev, [selectedSubjectCode]: data }))
      })
      .catch(() => {
        if (cancelled) return
        setFailedSubject(selectedSubjectCode)
      })

    return () => {
      cancelled = true
    }
  }, [selectedSubjectCode, subjectCache])

  const translationAvailable = hasTranslation(selectedSubjectCode, 'ru')

  useEffect(() => {
    if (lang !== 'ru' || !translationAvailable || translationCache[selectedSubjectCode]) return

    let cancelled = false

    loadSubjectTranslation(selectedSubjectCode)
      .then((map) => {
        if (cancelled || !map) return
        setTranslationCache((prev) => ({ ...prev, [selectedSubjectCode]: map }))
      })
      .catch(() => {
        // Fall back to English silently if the translation chunk fails to load.
      })

    return () => {
      cancelled = true
    }
  }, [lang, selectedSubjectCode, translationAvailable, translationCache])

  const activeTranslation = lang === 'ru' ? translationCache[selectedSubjectCode] : undefined

  const localize = useCallback(
    (question: QuizQuestion) => {
      const tr = activeTranslation?.get(question.id)
      if (!tr) return { text: question.question, options: question.options }
      return {
        text: tr.question,
        options: question.optionOrder.map(
          (originalIndex, idx) => tr.options[originalIndex] ?? question.options[idx],
        ),
      }
    },
    [activeTranslation],
  )

  const loadedQuestions = subjectCache[selectedSubjectCode]
  const loadError = failedSubject === selectedSubjectCode ? t.loadError : null
  const loadingSubject = !loadedQuestions && !loadError
  const questionChunks = useMemo(
    () => (loadedQuestions ? getQuestionChunks(loadedQuestions, 50) : []),
    [loadedQuestions],
  )
  const activeChunk = questionChunks[selectedChunkId] ?? questionChunks[0]
  const currentQuestion = questions[currentIndex]
  const currentRecord = recordsByIndex[currentIndex]
  const selectedIndex = currentRecord?.selectedIndex ?? null
  const submitted = currentRecord !== undefined
  const isReviewingPast = currentIndex < furthestIndex
  const canGoBack = currentIndex > 0
  const canGoForward = isReviewingPast

  const records = useMemo(
    () =>
      questions
        .map((_, idx) => recordsByIndex[idx])
        .filter((record): record is QuizAnswerRecord => record !== undefined),
    [questions, recordsByIndex],
  )

  const selectSubject = useCallback((code: SubjectCode) => {
    setSelectedSubjectCode(code)
    setSelectedChunkId(0)
    setFailedSubject(null)
  }, [])

  const startQuiz = useCallback(
    (chunkId: number) => {
      const chunk = questionChunks[chunkId] ?? questionChunks[0]
      if (!chunk) return
      setSelectedChunkId(chunk.id)
      setQuestions(prepareQuizSession(chunk.questions))
      setCurrentIndex(0)
      setFurthestIndex(0)
      setRecordsByIndex({})
      setShowMistakes(false)
      setStage('quiz')
    },
    [questionChunks],
  )

  const goHome = useCallback(() => {
    setQuestions([])
    setCurrentIndex(0)
    setFurthestIndex(0)
    setRecordsByIndex({})
    setShowMistakes(false)
    setStage('start')
  }, [])

  const startMistakesQuiz = useCallback(() => {
    if (!loadedQuestions) return
    const mistakeIds = new Set(
      records.filter((record) => !record.isCorrect).map((record) => record.question.id),
    )
    const mistakeQuestions = loadedQuestions.filter((q) => mistakeIds.has(q.id))
    if (mistakeQuestions.length === 0) return
    setQuestions(prepareQuizSession(mistakeQuestions))
    setCurrentIndex(0)
    setFurthestIndex(0)
    setRecordsByIndex({})
    setShowMistakes(false)
    setStage('quiz')
  }, [loadedQuestions, records])

  const handleOptionClick = useCallback(
    (optionIndex: number) => {
      if (!currentQuestion || submitted) return
      const isCorrect = optionIndex === currentQuestion.correctIndex
      setRecordsByIndex((prev) => ({
        ...prev,
        [currentIndex]: {
          question: currentQuestion,
          selectedIndex: optionIndex,
          isCorrect,
        },
      }))
    },
    [currentIndex, currentQuestion, submitted],
  )

  const handleNext = useCallback(() => {
    if (currentIndex + 1 >= questions.length) {
      setStage('result')
      return
    }
    const nextIndex = currentIndex + 1
    setFurthestIndex((prev) => Math.max(prev, nextIndex))
    setCurrentIndex(nextIndex)
  }, [currentIndex, questions.length])

  const goBack = useCallback(() => {
    if (!canGoBack) return
    if (submitted && currentIndex === furthestIndex && currentIndex + 1 < questions.length) {
      setFurthestIndex(currentIndex + 1)
    }
    setCurrentIndex((prev) => Math.max(0, prev - 1))
  }, [canGoBack, currentIndex, furthestIndex, questions.length, submitted])

  const goForward = useCallback(() => {
    if (!canGoForward) return
    setCurrentIndex((prev) => Math.min(furthestIndex, prev + 1))
  }, [canGoForward, furthestIndex])

  useEffect(() => {
    if (stage !== 'quiz' || !submitted || isReviewingPast) return

    const timer = window.setTimeout(() => {
      handleNext()
    }, delaySeconds * 1000)

    return () => window.clearTimeout(timer)
  }, [delaySeconds, handleNext, isReviewingPast, stage, submitted])

  useEffect(() => {
    if (stage !== 'quiz' || !currentQuestion) return

    const onKeyDown = (event: KeyboardEvent) => {
      if (
        event.target instanceof HTMLInputElement ||
        event.target instanceof HTMLTextAreaElement
      ) {
        return
      }

      if (event.key === 'ArrowLeft' && canGoBack) {
        event.preventDefault()
        goBack()
        return
      }

      if (event.key === 'ArrowRight' && canGoForward) {
        event.preventDefault()
        goForward()
        return
      }

      if (!submitted && event.key >= '1' && event.key <= '4') {
        const optionIndex = Number(event.key) - 1
        if (optionIndex < currentQuestion.options.length) {
          event.preventDefault()
          handleOptionClick(optionIndex)
        }
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [
    canGoBack,
    canGoForward,
    currentQuestion,
    goBack,
    goForward,
    handleOptionClick,
    stage,
    submitted,
  ])

  const correctCount = useMemo(
    () => records.filter((record) => record.isCorrect).length,
    [records],
  )

  const mistakes = useMemo(
    () => records.filter((record) => !record.isCorrect),
    [records],
  )

  const translationNotice =
    lang === 'ru' && !translationAvailable ? (
      <div className="border border-border bg-muted/40 px-3 py-2 text-[11px] text-muted-foreground">
        {t.noTranslation}
      </div>
    ) : null

  if (stage === 'start') {
    return (
      <div className="flex min-h-dvh flex-col bg-background text-foreground">
        <header className="border-b border-border bg-card">
          <div className="mx-auto flex max-w-3xl items-start gap-2 px-3 py-2.5">
            <nav
              aria-label="Subjects"
              className="grid flex-1 grid-cols-2 gap-1.5 sm:grid-cols-3 md:grid-cols-6"
            >
              {SUBJECTS.map((subject) => {
                const isSelected = subject.code === selectedSubjectCode
                return (
                  <button
                    key={subject.code}
                    type="button"
                    onClick={() => selectSubject(subject.code)}
                    className={cn(
                      'cursor-pointer border px-2 py-1.5 text-center text-xs font-medium transition-colors',
                      isSelected
                        ? 'border-primary bg-primary text-primary-foreground'
                        : 'border-border bg-background text-muted-foreground hover:bg-muted hover:text-foreground',
                    )}
                  >
                    {subject.shortLabel}
                  </button>
                )
              })}
            </nav>
            <LangToggle lang={lang} onChange={changeLang} className="mt-1" />
          </div>
        </header>

        <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col justify-center px-3 py-4">
          <div className="space-y-3 border border-border bg-card p-4 sm:p-6">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h1 className="text-base font-semibold tracking-tight sm:text-lg">
                {activeSubject.title}
              </h1>
              <span className="text-xs text-muted-foreground tabular-nums">
                {activeSubject.totalQuestions} {t.questions}
              </span>
            </div>

            {translationNotice}

            {loadError ? (
              <div className="border border-destructive/40 bg-destructive/10 p-3 text-xs text-destructive">
                {loadError}
              </div>
            ) : loadingSubject && questionChunks.length === 0 ? (
              <div className="py-8 text-center text-xs text-muted-foreground">
                {t.loading}
              </div>
            ) : (
              <div className="grid grid-cols-3 gap-1.5 sm:grid-cols-5 md:grid-cols-6">
                {questionChunks.map((chunk) => {
                  const isSelected = chunk.id === selectedChunkId
                  return (
                    <button
                      key={chunk.id}
                      type="button"
                      onClick={() => setSelectedChunkId(chunk.id)}
                      className={cn(
                        'cursor-pointer border px-2 py-1.5 text-center text-[11px] font-medium tabular-nums transition-colors sm:text-xs',
                        isSelected
                          ? 'border-primary bg-primary text-primary-foreground'
                          : 'border-border bg-background text-foreground hover:bg-muted',
                      )}
                    >
                      {chunk.label}
                    </button>
                  )
                })}
              </div>
            )}

            <Button
              size="default"
              className="w-full"
              disabled={!activeChunk || loadingSubject}
              onClick={() => startQuiz(selectedChunkId)}
            >
              {t.start}
            </Button>
          </div>
        </main>
      </div>
    )
  }

  if (stage === 'result') {
    const total = questions.length
    const percentage = total > 0 ? Math.round((correctCount / total) * 100) : 0

    return (
      <main className="min-h-dvh bg-background px-3 py-5 text-foreground">
        <div className="mx-auto w-full max-w-xl space-y-4">
          <section className="border border-border bg-card p-5 text-center sm:p-6">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium tabular-nums text-muted-foreground">
                {activeSubject.shortLabel} · {activeChunk?.label}
              </span>
              <LangToggle lang={lang} onChange={changeLang} />
            </div>
            <div className="mt-2 text-3xl font-semibold tracking-tight tabular-nums">
              {percentage}%
            </div>
            <p className="mt-1 text-xs text-muted-foreground tabular-nums">
              {correctCount} / {total}
            </p>

            <div className="mt-4 flex flex-wrap gap-2">
              <Button
                size="default"
                className="flex-1"
                onClick={() => startQuiz(selectedChunkId)}
              >
                <RotateCcw className="size-3.5" />
                {t.repeat}
              </Button>
              {mistakes.length > 0 && (
                <Button
                  size="default"
                  variant="secondary"
                  className="flex-1"
                  onClick={startMistakesQuiz}
                >
                  {t.practiceMistakes} ({mistakes.length})
                </Button>
              )}
              <Button size="default" variant="outline" onClick={goHome}>
                <Home className="size-3.5" />
                {t.home}
              </Button>
            </div>
          </section>

          {mistakes.length > 0 && (
            <section className="border border-border bg-card">
              <button
                type="button"
                onClick={() => setShowMistakes((prev) => !prev)}
                className="flex w-full cursor-pointer items-center justify-between px-4 py-3 text-left text-xs font-medium hover:bg-muted/50"
              >
                <span>
                  {t.mistakes} ({mistakes.length})
                </span>
                {showMistakes ? (
                  <ChevronUp className="size-4 text-muted-foreground" />
                ) : (
                  <ChevronDown className="size-4 text-muted-foreground" />
                )}
              </button>

              {showMistakes && (
                <div className="divide-y divide-border border-t border-border">
                  {mistakes.map((record, index) => {
                    const view = localize(record.question)
                    return (
                      <div key={`${record.question.id}-${index}`} className="space-y-2 p-4">
                        <RichContent
                          html={view.text}
                          className="quiz-rich text-xs font-medium leading-snug sm:text-sm"
                        />
                        <div className="space-y-1 text-xs">
                          <RichContent
                            html={view.options[record.selectedIndex] ?? ''}
                            className="quiz-rich text-destructive"
                          />
                          <RichContent
                            html={view.options[record.question.correctIndex] ?? ''}
                            className="quiz-rich text-success-foreground"
                          />
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </section>
          )}
        </div>
      </main>
    )
  }

  if (!currentQuestion) return null

  const progress = (records.length / questions.length) * 100
  const currentView = localize(currentQuestion)

  return (
    <div className="flex min-h-dvh flex-col bg-background text-foreground">
      <header className="sticky top-0 z-10 border-b border-border bg-background/95 backdrop-blur-sm">
        <div className="h-1 w-full bg-muted">
          <div
            className="h-full bg-primary transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>
        <div className="mx-auto flex max-w-2xl items-center justify-between gap-2 px-3 py-2 text-xs">
          <div className="flex items-center gap-2 font-medium tabular-nums">
            <button
              type="button"
              onClick={goHome}
              title={t.home}
              aria-label={t.home}
              className="flex size-6 cursor-pointer items-center justify-center border border-border bg-card text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              <Home className="size-3.5" />
            </button>
            <span className="text-muted-foreground">
              {currentIndex + 1}/{questions.length}
            </span>
            <span className="text-success-foreground">✓ {correctCount}</span>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1" aria-label="Auto-advance delay">
              {DELAY_OPTIONS.map((sec) => (
                <button
                  key={sec}
                  type="button"
                  onClick={() => setDelaySeconds(sec)}
                  className={cn(
                    'cursor-pointer border px-1.5 py-0.5 text-[11px] font-medium tabular-nums transition-colors',
                    delaySeconds === sec
                      ? 'border-primary bg-primary text-primary-foreground'
                      : 'border-border bg-card text-muted-foreground hover:text-foreground',
                  )}
                >
                  {sec}s
                </button>
              ))}
            </div>
            <LangToggle lang={lang} onChange={changeLang} />
          </div>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col justify-center px-3 py-3 sm:py-5">
        <div className="space-y-3">
          {translationNotice}

          <div className="border border-border bg-card p-3.5 sm:p-5">
            <RichContent
              html={currentView.text}
              className="quiz-rich text-sm font-medium leading-snug sm:text-base sm:leading-relaxed"
            />
          </div>

          <div className="space-y-1.5 sm:space-y-2">
            {currentView.options.map((option, idx) => {
              const isSelected = selectedIndex === idx
              const isCorrectOption = currentQuestion.correctIndex === idx

              let stateClasses = 'border-border bg-card hover:bg-muted/60 text-foreground'

              if (submitted) {
                if (isCorrectOption) {
                  stateClasses = 'border-success bg-success-surface text-success-foreground'
                } else if (isSelected) {
                  stateClasses = 'border-destructive bg-destructive/10 text-destructive'
                } else {
                  stateClasses = 'border-border bg-card opacity-50'
                }
              }

              return (
                <button
                  key={idx}
                  type="button"
                  disabled={submitted}
                  onClick={() => handleOptionClick(idx)}
                  className={cn(
                    'flex w-full items-start gap-2.5 border px-3 py-2.5 text-left text-xs transition-colors sm:gap-3 sm:px-3.5 sm:py-3 sm:text-sm',
                    !submitted && 'cursor-pointer',
                    stateClasses,
                  )}
                >
                  <span
                    className={cn(
                      'mt-0.5 flex size-5 shrink-0 items-center justify-center border text-[11px] font-semibold tabular-nums',
                      !submitted && 'border-border bg-muted/60 text-muted-foreground',
                      submitted &&
                        isCorrectOption &&
                        'border-success bg-success text-primary-foreground',
                      submitted &&
                        isSelected &&
                        !isCorrectOption &&
                        'border-destructive bg-destructive text-primary-foreground',
                    )}
                  >
                    {submitted && isCorrectOption ? (
                      <Check className="size-3" />
                    ) : submitted && isSelected ? (
                      <X className="size-3" />
                    ) : (
                      idx + 1
                    )}
                  </span>
                  <RichContent html={option} className="quiz-rich flex-1 leading-snug" />
                </button>
              )
            })}
          </div>
          <div className="flex items-center justify-between pt-0.5">
            <Button
              variant="outline"
              size="icon-sm"
              disabled={!canGoBack}
              onClick={goBack}
              aria-label="Previous question"
            >
              <ArrowLeft className="size-4" />
            </Button>
            <Button
              variant="outline"
              size="icon-sm"
              disabled={!canGoForward}
              onClick={goForward}
              aria-label="Next question"
            >
              <ArrowRight className="size-4" />
            </Button>
          </div>
        </div>
      </main>
    </div>
  )
}

export default App
