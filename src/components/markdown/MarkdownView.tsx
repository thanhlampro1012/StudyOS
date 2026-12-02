/**
 * Hiển thị Markdown + GFM (bảng, checklist) + công thức toán KaTeX ($...$, $$...$$)
 * + code block tô màu + [[wiki-link]] bấm được.
 * Không bật rehype-raw: HTML thô trong ghi chú chỉ hiện dạng chữ -> chặn XSS.
 */
import { memo, useMemo } from 'react'
import ReactMarkdown, { type Components, type Options } from 'react-markdown'
import remarkGfm from 'remark-gfm'
import remarkMath from 'remark-math'
import rehypeKatex from 'rehype-katex'
import 'katex/dist/katex.min.css'
import { wikiLinksToMarkdown, wikiTargetFromHref } from '@/lib/markdown/wikiMarkdown'
import { CodeBlock } from './CodeBlock'

interface Props {
  markdown: string
  onWikiLink?: (title: string) => void
}

const remarkPlugins: Options['remarkPlugins'] = [remarkGfm, remarkMath]
// throwOnError: false -> công thức gõ dở/sai hiện màu đỏ thay vì làm vỡ cả ghi chú
const rehypePlugins: Options['rehypePlugins'] = [[rehypeKatex, { throwOnError: false, strict: false }]]

export const MarkdownView = memo(function MarkdownView({ markdown, onWikiLink }: Props) {
  const source = useMemo(() => wikiLinksToMarkdown(markdown), [markdown])

  const components = useMemo<Components>(
    () => ({
      pre: ({ children }) => <>{children}</>, // CodeBlock tự bọc <pre>
      code: ({ className, children }) => {
        const lang = /language-([\w+#-]+)/.exec(className ?? '')?.[1]
        const text = String(children).replace(/\n$/, '')
        if (!lang && !text.includes('\n')) return <code className="md-inline-code">{children}</code>
        return <CodeBlock code={text} lang={lang} />
      },
      a: ({ href, children }) => {
        const target = wikiTargetFromHref(href)
        if (target !== null) {
          return (
            <button type="button" className="md-wiki-link" onClick={() => onWikiLink?.(target)} title={`Mở ghi chú "${target}"`}>
              {children}
            </button>
          )
        }
        return (
          <a href={href} target="_blank" rel="noopener noreferrer">
            {children}
          </a>
        )
      },
    }),
    [onWikiLink],
  )

  return (
    <div className="markdown">
      <ReactMarkdown remarkPlugins={remarkPlugins} rehypePlugins={rehypePlugins} components={components}>
        {source}
      </ReactMarkdown>
    </div>
  )
})
