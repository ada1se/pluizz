interface RichContentProps {
  html: string
  className?: string
}

function normalizeQuestionHtml(raw: string): string {
  // Collapse whitespace around structural HTML tags, then convert remaining line breaks.
  const withoutStructuralNewlines = raw.replace(
    /\s*(<\/?(?:table|thead|tbody|tr|th|td|ol|ul|li|p|br)[^>]*>)\s*/gi,
    '$1',
  )
  return withoutStructuralNewlines.replace(/\n/g, '<br />')
}

export function RichContent({ html, className }: RichContentProps) {
  return (
    <div
      className={className}
      dangerouslySetInnerHTML={{ __html: normalizeQuestionHtml(html) }}
    />
  )
}
