import { isValidElement } from "react"
import Markdown, { type Components } from "react-markdown"
import remarkGfm from "remark-gfm"
import {
  CodeBlock,
  CodeBlockActions,
  CodeBlockContent,
  CodeBlockCopyButton,
  CodeBlockLine,
} from "~/components/ui/code-block"
import { useHighlightedCode } from "~/hooks/use-highlighted-code"

function HighlightedCode({ code, language }: { code: string; language: string }) {
  const lines = useHighlightedCode(code, language)
  return (
    <CodeBlock size="sm">
      <CodeBlockActions>
        <CodeBlockCopyButton value={code} aria-label="Salin kode" />
      </CodeBlockActions>
      <CodeBlockContent>
        {lines.map((line, index) => (
          <CodeBlockLine key={index}>{line}</CodeBlockLine>
        ))}
      </CodeBlockContent>
    </CodeBlock>
  )
}

const components: Components = {
  pre({ children }) {
    if (!isValidElement<{ className?: string; children?: React.ReactNode }>(children)) {
      return <pre>{children}</pre>
    }
    const language = /language-(\S+)/.exec(children.props.className ?? "")?.[1] ?? "text"
    return (
      <HighlightedCode
        code={String(children.props.children ?? "").replace(/\n$/, "")}
        language={language}
      />
    )
  },
  code: ({ children }) => (
    <code className="rounded bg-muted px-1 py-0.5 font-mono text-[0.9em]">{children}</code>
  ),
  a: ({ href, children }) => (
    <a href={href} target="_blank" rel="noreferrer" className="text-primary underline underline-offset-3">
      {children}
    </a>
  ),
  // Gambar dari jawaban model tidak dimuat otomatis; cukup tautannya.
  img: ({ src, alt }) => (
    <a href={src} target="_blank" rel="noreferrer" className="text-primary underline underline-offset-3">
      {alt || "Buka gambar"}
    </a>
  ),
  h1: ({ children }) => <h3 className="text-lg font-medium">{children}</h3>,
  h2: ({ children }) => <h3 className="text-base font-medium">{children}</h3>,
  h3: ({ children }) => <h4 className="font-medium">{children}</h4>,
  ul: ({ children }) => <ul className="flex list-disc flex-col gap-1 pl-5">{children}</ul>,
  ol: ({ children, start }) => (
    <ol start={start} className="flex list-decimal flex-col gap-1 pl-5">
      {children}
    </ol>
  ),
  blockquote: ({ children }) => (
    <blockquote className="border-l-2 pl-3 text-muted-foreground">{children}</blockquote>
  ),
  hr: () => <hr className="border-border" />,
  table: ({ children }) => (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse text-left">{children}</table>
    </div>
  ),
  th: ({ children }) => <th className="border-b px-2 py-1.5 font-medium">{children}</th>,
  td: ({ children }) => <td className="border-b px-2 py-1.5 align-top">{children}</td>,
}

export function ChatMarkdown({ children }: { children: string }) {
  return (
    <div className="flex min-w-0 flex-col gap-3">
      <Markdown remarkPlugins={[remarkGfm]} components={components}>
        {children}
      </Markdown>
    </div>
  )
}
