import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, Code2, Flame, Lightbulb, ListOrdered, Timer, Footprints, Repeat } from 'lucide-react'
import clsx from 'clsx'
import { PROBLEMS, dailyChallenge, type CodingProblem } from '../content/practice'
import { CodeBlock, parseRange } from '../components/ui/CodeBlock'
import { LevelBadge, PageHeader } from '../components/ui'

function ProblemDetail({ p }: { p: CodingProblem }) {
  const [note, setNote] = useState<number | null>(null)
  const [dry, setDry] = useState(0)
  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <Link to="/practice" className="inline-flex items-center gap-1 text-sm text-slate-500 hover:text-brand-600"><ArrowLeft size={14} /> All problems</Link>
      <div>
        <div className="flex items-center gap-2"><LevelBadge level={p.difficulty} /><span className="chip bg-slate-100 text-slate-600">{p.category}</span></div>
        <h1 className="mt-2 text-3xl font-extrabold text-ink-900">{p.title}</h1>
      </div>
      <div className="card p-6"><h2 className="section-title mb-2">Problem</h2><p className="text-slate-700">{p.problem}</p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <div className="rounded-lg bg-slate-50 p-3 font-mono text-sm"><div className="text-xs text-slate-500">Sample input</div>{p.sampleInput}</div>
          <div className="rounded-lg bg-slate-50 p-3 font-mono text-sm"><div className="text-xs text-slate-500">Sample output</div>{p.sampleOutput}</div>
        </div>
      </div>
      <div className="card p-6"><h2 className="section-title mb-2"><Lightbulb className="text-brand-500" size={20} /> Logic</h2><p className="text-slate-700">{p.logic}</p></div>
      <div className="card p-6"><h2 className="section-title mb-3"><ListOrdered className="text-brand-500" size={20} /> Algorithm</h2>
        <ol className="ml-5 list-decimal space-y-1 text-slate-700">{p.algorithm.map((a) => <li key={a}>{a}</li>)}</ol>
      </div>
      <div className="card p-6">
        <h2 className="section-title mb-3"><Code2 className="text-brand-500" size={20} /> Java code — line by line</h2>
        <div className="grid gap-4 lg:grid-cols-[1.3fr_1fr]">
          <CodeBlock code={p.code} runnable highlightLines={note !== null ? parseRange(p.lineByLine[note].lines) : []} />
          <ul className="space-y-2">
            {p.lineByLine.map((n, i) => (
              <li key={i}><button onClick={() => setNote(note === i ? null : i)} className={clsx('w-full rounded-lg border p-3 text-left text-sm', note === i ? 'border-brand-400 bg-brand-50' : 'border-slate-200')}>
                <span className="mr-2 rounded bg-slate-800 px-1.5 py-0.5 font-mono text-[11px] text-white">L{n.lines}</span>{n.text}
              </button></li>
            ))}
          </ul>
        </div>
      </div>
      <div className="card p-6">
        <h2 className="section-title mb-3"><Footprints className="text-brand-500" size={20} /> Dry run</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="text-left text-xs uppercase text-slate-500"><th className="p-2">#</th><th className="p-2">Step</th><th className="p-2">State</th></tr></thead>
            <tbody>
              {p.dryRun.map((d, i) => (
                <tr key={i} className={clsx('border-t border-slate-100 transition', i === dry ? 'bg-brand-50' : i > dry ? 'opacity-30' : '')}>
                  <td className="p-2 font-bold">{i + 1}</td><td className="p-2 font-mono">{d.step}</td><td className="p-2 font-mono">{d.state}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="mt-3 flex gap-2">
          <button className="btn-ghost" onClick={() => setDry(0)}>Restart</button>
          <button className="btn-primary" disabled={dry >= p.dryRun.length - 1} onClick={() => setDry(dry + 1)}>Next step</button>
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="card p-5"><div className="flex items-center gap-2 text-sm text-slate-500"><Timer size={16} /> Time complexity</div><div className="mt-1 font-mono text-xl font-bold">{p.time}</div></div>
        <div className="card p-5"><div className="flex items-center gap-2 text-sm text-slate-500"><Timer size={16} /> Space complexity</div><div className="mt-1 font-mono text-xl font-bold">{p.space}</div></div>
      </div>
      {p.alternative && (
        <div className="card p-6">
          <h2 className="section-title mb-3"><Repeat className="text-brand-500" size={20} /> Alternative: {p.alternative.title}</h2>
          <CodeBlock code={p.alternative.code} />
          <p className="mt-3 text-sm text-slate-600">{p.alternative.note}</p>
        </div>
      )}
    </div>
  )
}

export default function PracticePage() {
  const { slug } = useParams()
  const [cat, setCat] = useState('All')
  const p = slug && PROBLEMS.find((x) => x.slug === slug)
  if (p) return <ProblemDetail p={p} />

  const daily = dailyChallenge()
  const cats = ['All', ...Array.from(new Set(PROBLEMS.map((x) => x.category)))]
  const list = PROBLEMS.filter((x) => cat === 'All' || x.category === cat)

  return (
    <div>
      <PageHeader icon={<Code2 />} title="Coding Practice" subtitle="Every program comes with the problem, logic, algorithm, line-by-line code, dry run, complexity and an alternative solution." />
      <div className="card mb-8 overflow-hidden">
        <div className="flex items-center gap-2 bg-gradient-to-r from-orange-500 to-red-500 px-6 py-4 font-bold text-white"><Flame /> Today's Daily Challenge — 5 problems</div>
        <div className="grid divide-y divide-slate-100 md:grid-cols-5 md:divide-x md:divide-y-0">
          {daily.map((d, i) => (
            <Link key={d.slug} to={`/practice/${d.slug}`} className="p-4 hover:bg-brand-50">
              <div className="text-xs font-bold text-slate-400">#{i + 1}</div>
              <div className="font-semibold text-ink-900">{d.title}</div>
              <div className="mt-1"><LevelBadge level={d.difficulty} /></div>
            </Link>
          ))}
        </div>
      </div>
      <div className="mb-4 flex flex-wrap gap-2">
        {cats.map((c) => <button key={c} onClick={() => setCat(c)} className={clsx('chip px-3 py-1.5', cat === c ? 'bg-brand-500 text-white' : 'bg-white text-slate-600 ring-1 ring-slate-200')}>{c}</button>)}
      </div>
      <div className="card divide-y divide-slate-100">
        {list.map((x) => (
          <Link key={x.slug} to={`/practice/${x.slug}`} className="flex items-center gap-4 p-4 hover:bg-slate-50">
            <Code2 size={18} className="text-slate-400" />
            <div className="flex-1"><div className="font-semibold text-ink-900">{x.title}</div><div className="text-xs text-slate-500">{x.category} · {x.time}</div></div>
            <LevelBadge level={x.difficulty} />
          </Link>
        ))}
      </div>
      <p className="mt-4 text-sm text-slate-500">The problem bank grows in Phase 8 to cover all 13 Module 15 categories.</p>
    </div>
  )
}
