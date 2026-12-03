import { cn } from '@/lib/utils'
import type { QuizLang } from '@/types/quiz'

interface LangToggleProps {
  lang: QuizLang
  onChange: (lang: QuizLang) => void
  className?: string
}

const LANGS: QuizLang[] = ['en', 'ru']

export function LangToggle({ lang, onChange, className }: LangToggleProps) {
  return (
    <div
      role="group"
      aria-label="Language"
      className={cn('flex shrink-0 border border-border bg-card', className)}
    >
      {LANGS.map((code) => (
        <button
          key={code}
          type="button"
          aria-pressed={lang === code}
          onClick={() => onChange(code)}
          className={cn(
            'cursor-pointer px-1.5 py-0.5 text-[11px] font-medium uppercase transition-colors',
            lang === code
              ? 'bg-primary text-primary-foreground'
              : 'text-muted-foreground hover:text-foreground',
          )}
        >
          {code}
        </button>
      ))}
    </div>
  )
}
