import { useEffect, useMemo, useState } from 'react'
import { CheckCircle2, ChevronDown, Clock, GraduationCap, Mic, XCircle } from 'lucide-react'
import clsx from 'clsx'
import { INTERVIEW_CATEGORIES, INTERVIEW_QUESTIONS, type InterviewQuestion } from '../content/interview'
import { CodeBlock } from '../components/ui/CodeBlock'
import { PageHeader } from '../components/ui'
import { useProgress } from '../store/progress'

function QuestionCard({ q }: { q: InterviewQuestion }) {
  const [open, setOpen] = useState(false)
  return (
    <div className="card overflow-hidden">
      <button onClick={() => setOpen(!open)} className="flex w-full items-start gap-3 p-5 text-left hover:bg-slate-50">
        <div className="flex-1">
          <div className="mb-1 flex flex-wrap gap-2"><span className="chip bg-slate-100 text-slate-600">{q.category}</span><span className="chip bg-violet-50 text-violet-700">{q.experience}+ yr</span></div>
          <div className="font-semibold text-ink-900">{q.question}</div>
        </div>
        <ChevronDown className={clsx('mt-1 shrink-0 text-slate-400 transition', open && 'rotate-180')} />
      </button>
      {open && (
        <div className="space-y-4 border-t border-slate-100 p-5 text-sm">
          <div><div className="mb-1 font-bold text-emerald-700">1. Interview-ready answer</div><p className="leading-7 text-slate-700">{q.answer}</p></div>
          <div><div className="mb-1 font-bold text-amber-700">2. Simple explanation</div><p className="text-slate-700">{q.simple}</p></div>
          <div><div className="mb-1 font-bold text-sky-700">3. Real-time example</div><p className="text-slate-700">{q.example}</p></div>
          {q.code && <div><div className="mb-1 font-bold text-violet-700">4. Code example</div><CodeBlock code={q.code} language={q.category === 'SQL' ? 'sql' : 'java'} /></div>}
          <div><div className="mb-1 font-bold text-rose-700">{q.code ? 5 : 4}. Common follow-up questions</div><ul className="ml-5 list-disc text-slate-700">{q.followUps.map((f) => <li key={f}>{f}</li>)}</ul></div>
        </div>
      )}
    </div>
  )
}

const MOCK_SECONDS = 30 * 60

/** Keyword-coverage evaluation. A real AI evaluator can replace this in Phase 8. */
function evaluate(answer: string, q: InterviewQuestion) {
  const a = answer.toLowerCase()
  const hit = q.keywords.filter((k) => a.includes(k.toLowerCase()))
  const coverage = hit.length / q.keywords.length
  const lengthOk = answer.trim().split(/\s+/).length >= 25
  const score = Math.round(Math.min(5, coverage * 4 + (lengthOk ? 1 : 0)))
  return { hit, missed: q.keywords.filter((k) => !hit.includes(k)), score }
}

function MockInterview({ onExit }: { onExit: () => void }) {
  const { recordMockInterview } = useProgress()
  const questions = useMemo(() => [...INTERVIEW_QUESTIONS].sort(() => Math.random() - 0.5).slice(0, 6), [])
  const [i, setI] = useState(0)
  const [answer, setAnswer] = useState('')
  const [results, setResults] = useState<{ q: InterviewQuestion; answer: string; score: number; missed: string[] }[]>([])
  const [revealed, setRevealed] = useState(false)
  const [left, setLeft] = useState(MOCK_SECONDS)
  const done = i >= questions.length || left <= 0

  useEffect(() => {
    if (done) return
    const t = setInterval(() => setLeft((s) => s - 1), 1000)
    return () => clearInterval(t)
  }, [done])

  const total = results.reduce((s, r) => s + r.score, 0)
  useEffect(() => { if (done && results.length) recordMockInterview(total, results.length * 5) }, [done]) // eslint-disable-line react-hooks/exhaustive-deps

  if (done) {
    return (
      <div className="space-y-4">
        <div className="card bg-gradient-to-br from-ink-900 to-ink-800 p-8 text-center text-white">
          <GraduationCap className="mx-auto" size={40} />
          <div className="mt-2 text-4xl font-extrabold">{total} / {results.length * 5}</div>
          <div className="text-slate-300">{left <= 0 ? 'Time is up!' : 'Interview complete'} · {results.length} questions answered</div>
        </div>
        {results.map((r, k) => (
          <div key={k} className="card p-5 text-sm">
            <div className="flex justify-between font-semibold text-ink-900"><span>{r.q.question}</span><span className="text-brand-600">{r.score}/5</span></div>
            {r.missed.length > 0 && <div className="mt-2 text-rose-700">Missing points: {r.missed.join(', ')}</div>}
            <div className="mt-2 text-slate-600"><b>Model answer:</b> {r.q.answer}</div>
          </div>
        ))}
        <button className="btn-primary" onClick={onExit}>Back to question bank</button>
      </div>
    )
  }

  const q = questions[i]
  const ev = revealed ? evaluate(answer, q) : null
  const mm = String(Math.floor(left / 60)).padStart(2, '0')
  const ss = String(left % 60).padStart(2, '0')

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <div className="flex items-center justify-between">
        <span className="text-sm font-semibold text-slate-500">Question {i + 1} of {questions.length}</span>
        <span className={clsx('flex items-center gap-1 rounded-full px-3 py-1 font-mono text-sm font-bold', left < 300 ? 'bg-rose-100 text-rose-700' : 'bg-slate-100 text-ink-900')}><Clock size={14} /> {mm}:{ss}</span>
      </div>
      <div className="card p-6">
        <div className="mb-2 flex gap-2"><span className="chip bg-slate-100 text-slate-600">{q.category}</span><span className="chip bg-violet-50 text-violet-700">{q.experience}+ yr</span></div>
        <div className="flex gap-3 text-xl font-bold text-ink-900"><Mic className="mt-1 shrink-0 text-brand-500" />{q.question}</div>
        <textarea value={answer} onChange={(e) => setAnswer(e.target.value)} disabled={revealed} rows={7} placeholder="Type your answer as you would say it in the interview…" className="mt-5 w-full rounded-xl border border-slate-200 p-3 text-sm outline-none focus:border-brand-400" />
        {ev && (
          <div className="mt-4 space-y-3 text-sm">
            <div className="flex items-center justify-between rounded-xl bg-slate-50 p-3"><span className="font-semibold">Your score</span><span className="text-xl font-extrabold text-brand-600">{ev.score}/5</span></div>
            <div className="flex flex-wrap gap-1.5">
              {ev.hit.map((h) => <span key={h} className="chip bg-emerald-50 text-emerald-700"><CheckCircle2 size={12} />{h}</span>)}
              {ev.missed.map((h) => <span key={h} className="chip bg-rose-50 text-rose-700"><XCircle size={12} />{h}</span>)}
            </div>
            <div className="rounded-xl bg-emerald-50 p-3 text-emerald-900"><b>Model answer:</b> {q.answer}</div>
          </div>
        )}
        <div className="mt-4 flex justify-end gap-2">
          <button className="btn-ghost" onClick={onExit}>End interview</button>
          {!revealed ? (
            <button className="btn-primary" disabled={!answer.trim()} onClick={() => setRevealed(true)}>Submit answer</button>
          ) : (
            <button className="btn-primary" onClick={() => { setResults([...results, { q, answer, score: ev!.score, missed: ev!.missed }]); setAnswer(''); setRevealed(false); setI(i + 1) }}>Next question</button>
          )}
        </div>
      </div>
      <p className="text-xs text-slate-500">Evaluation checks whether your answer covers the key points interviewers expect. Compare with the model answer to improve.</p>
    </div>
  )
}

export default function InterviewPage() {
  const [cat, setCat] = useState('All')
  const [exp, setExp] = useState(0)
  const [mock, setMock] = useState(false)
  const { state } = useProgress()
  const list = INTERVIEW_QUESTIONS.filter((q) => (cat === 'All' || q.category === cat) && (exp === 0 || q.experience === exp))

  if (mock) return <MockInterview onExit={() => setMock(false)} />

  return (
    <div>
      <PageHeader
        icon={<GraduationCap />}
        title="Interview Preparation"
        subtitle="Interview-ready answers, simple explanations, real project examples, code and the follow-ups interviewers ask — for 1 to 5 years of experience."
        actions={<button className="btn-primary px-5 py-3" onClick={() => setMock(true)}><Mic size={18} /> Start 30-min mock interview</button>}
      />
      {state.mockInterviews.length > 0 && (
        <div className="mb-6 text-sm text-slate-600">Past mock interviews: {state.mockInterviews.slice(-5).map((m) => `${m.score}/${m.outOf}`).join(' · ')}</div>
      )}
      <div className="mb-3 flex flex-wrap gap-2">
        {['All', ...INTERVIEW_CATEGORIES].map((c) => <button key={c} onClick={() => setCat(c)} className={clsx('chip px-3 py-1.5', cat === c ? 'bg-brand-500 text-white' : 'bg-white text-slate-600 ring-1 ring-slate-200')}>{c}</button>)}
      </div>
      <div className="mb-6 flex flex-wrap gap-2">
        {[0, 1, 2, 3, 4, 5].map((e) => <button key={e} onClick={() => setExp(e)} className={clsx('chip px-3 py-1.5', exp === e ? 'bg-violet-600 text-white' : 'bg-white text-slate-600 ring-1 ring-slate-200')}>{e === 0 ? 'Any experience' : `${e} year${e > 1 ? 's' : ''}`}</button>)}
      </div>
      <div className="space-y-3">
        {list.map((q) => <QuestionCard key={q.id} q={q} />)}
        {list.length === 0 && <div className="card p-8 text-center text-slate-500">No questions for this filter yet — the bank grows in Phase 8.</div>}
      </div>
    </div>
  )
}
