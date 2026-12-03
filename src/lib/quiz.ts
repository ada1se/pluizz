import type { QuizQuestion, RawQuestion } from '@/types/quiz'

export interface QuestionChunk {
  id: number
  label: string
  questions: RawQuestion[]
}

function shuffleArray<T>(items: T[]): T[] {
  const copy = [...items]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

export function getQuestionChunks(
  rawQuestions: RawQuestion[],
  chunkSize = 50,
): QuestionChunk[] {
  const chunks: QuestionChunk[] = []
  for (let start = 0; start < rawQuestions.length; start += chunkSize) {
    const end = Math.min(start + chunkSize, rawQuestions.length)
    chunks.push({
      id: chunks.length,
      label: `${start + 1}–${end}`,
      questions: rawQuestions.slice(start, end),
    })
  }
  return chunks
}

export function prepareQuizSession(chunkQuestions: RawQuestion[]): QuizQuestion[] {
  return shuffleArray(chunkQuestions).map((item) => {
    const taggedOptions = item.options.map((text, index) => ({
      text,
      originalIndex: index,
      isCorrect: index === item.correctIndex,
    }))
    const shuffledOptions = shuffleArray(taggedOptions)
    const correctIndex = shuffledOptions.findIndex((opt) => opt.isCorrect)

    return {
      id: item.id,
      question: item.question,
      options: shuffledOptions.map((opt) => opt.text),
      optionOrder: shuffledOptions.map((opt) => opt.originalIndex),
      correctIndex,
    }
  })
}
