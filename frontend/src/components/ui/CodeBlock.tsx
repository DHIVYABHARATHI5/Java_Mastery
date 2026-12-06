import { useState } from 'react'
import { Check, Copy, Play } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

const KEYWORDS = new Set(
  'abstract assert boolean break byte case catch char class const continue default do double else enum extends final finally float for goto if implements import instanceof int interface long native new package private protected public return short static strictfp super switch synchronized this throw throws transient try void volatile while var record sealed permits yield true false null'.split(' '),
)

const SQL_KEYWORDS = new Set(
  'select from where and or not in is null like between as distinct order by group having limit offset insert into values update set delete create table drop alter add column primary key foreign references unique default check index on join inner left right full outer cross union all exists case when then else end begin commit rollback savepoint transaction start procedure function call declare delimiter returns return if constraint cascade auto_increment int integer bigint varchar char text decimal date datetime timestamp boolean asc desc count sum avg min max with over partition rank dense_rank row_number view trigger grant revoke truncate use database show describe explain out inout for while loop leave iterate cursor fetch open close handler signal sqlstate deterministic'.split(' '),
)

/** Minimal tokenizer → HTML-safe spans. Good enough for teaching snippets. */
function highlight(line: string, sql = false): React.ReactNode[] {
  const out: React.ReactNode[] = []
  const re = sql
    ? /(--.*$|#.*$)|('(?:[^'\\]|\\.|'')*'|"(?:[^"\\]|\\.)*"|`[^`]*`)|(@\w+)|(\b\d+(?:\.\d+)?\b)|(\b[A-Za-z_]\w*\b)/g
    : /(\/\/.*$|#.*$)|("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')|(@\w+)|(\b\d+(?:\.\d+)?[lLfFdD]?\b)|(\b[A-Za-z_]\w*\b)/g
  let last = 0
  let m: RegExpExecArray | null
  let k = 0
  while ((m = re.exec(line))) {
    if (m.index > last) out.push(line.slice(last, m.index))
    const [tok, com, str, ann, num, word] = m
    let cls = ''
    if (com) cls = 'tok-com'
    else if (str) cls = 'tok-str'
    else if (ann) cls = 'tok-ann'
    else if (num) cls = 'tok-num'
    else if (word && (sql ? SQL_KEYWORDS.has(word.toLowerCase()) : KEYWORDS.has(word))) cls = 'tok-kw'
    else if (word && !sql && /^[A-Z]/.test(word)) cls = 'tok-type'
    out.push(cls ? <span key={k++} className={cls}>{tok}</span> : tok)
    last = m.index + tok.length
  }
  if (last < line.length) out.push(line.slice(last))
  return out
}

export function parseRange(r: string): number[] {
  const [a, b] = r.split('-').map(Number)
  if (!b) return [a]
  return Array.from({ length: b - a + 1 }, (_, i) => a + i)
}

interface Props {
  code: string
  title?: string
  highlightLines?: number[]
  onLineClick?: (line: number) => void
  runnable?: boolean
  language?: 'java' | 'sql' | 'text' | 'bash'
}

export function CodeBlock({ code, title, highlightLines = [], onLineClick, runnable, language = 'java' }: Props) {
  const [copied, setCopied] = useState(false)
  const navigate = useNavigate()
  const lines = code.split('\n')
  const copy = async () => {
    try { await navigator.clipboard.writeText(code); setCopied(true); setTimeout(() => setCopied(false), 1500) } catch { /* ignore */ }
  }
  return (
    <div className="overflow-hidden rounded-xl border border-slate-800 bg-[#0f111a] text-[13px] shadow-sm">
      <div className="flex items-center justify-between border-b border-slate-800 px-4 py-2 text-xs text-slate-400">
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-red-400/80" />
          <span className="h-2.5 w-2.5 rounded-full bg-yellow-400/80" />
          <span className="h-2.5 w-2.5 rounded-full bg-green-400/80" />
          <span className="ml-2 font-mono">{title ?? language}</span>
        </div>
        <div className="flex items-center gap-1">
          {runnable && (
            <button onClick={() => navigate('/playground', { state: { code } })} className="flex items-center gap-1 rounded px-2 py-1 hover:bg-slate-800 hover:text-white">
              <Play size={13} /> Try it
            </button>
          )}
          <button onClick={copy} className="flex items-center gap-1 rounded px-2 py-1 hover:bg-slate-800 hover:text-white">
            {copied ? <Check size={13} /> : <Copy size={13} />} {copied ? 'Copied' : 'Copy'}
          </button>
        </div>
      </div>
      <pre className="overflow-x-auto py-3 font-mono leading-6 text-slate-200">
        {lines.map((l, i) => {
          const n = i + 1
          const hl = highlightLines.includes(n)
          return (
            <div
              key={i}
              onClick={() => onLineClick?.(n)}
              className={`flex pr-4 ${hl ? 'bg-brand-500/20 border-l-2 border-brand-400' : 'border-l-2 border-transparent'} ${onLineClick ? 'cursor-pointer hover:bg-white/5' : ''}`}
            >
              <span className="w-10 shrink-0 select-none pr-3 text-right text-slate-600">{n}</span>
              <code className="whitespace-pre">{language === 'text' ? l : highlight(l, language === 'sql')}</code>
            </div>
          )
        })}
      </pre>
    </div>
  )
}
