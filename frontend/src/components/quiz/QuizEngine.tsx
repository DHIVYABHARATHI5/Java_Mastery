import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowRight, CheckCircle2, Info, RotateCcw, Trophy, XCircle, AlertTriangle, ThumbsUp } from 'lucide-react'
import clsx from 'clsx'
import type { Difficulty, Mcq } from '../../content/types'
import { useProgress, type QuizAttempt } from '../../store/progress'
import { adviceFor } from '../../lib/analytics'
import { CodeBlock } from '../ui/CodeBlock'
import { LevelBadge } from '../ui'

const LETTERS = ['A', 'B', 'C', 'D']

export function QuizEngine({ topicSlug, mcqs, onFinish }: { topicSlug: string; mcqs: Mcq[]; onFinish?: (a: QuizAttempt) => void }) {
  const { state, recordAttempt } = useProgress()
  const [idx, setIdx] = useState(0)
  const [answers, setAnswers] = useState<(number | null)[]>(() => mcqs.map(() => null))
  const [finished, setFinished] = useState<QuizAttempt | null>(null)

  const previous = useMemo(() => state.attempts.filter((a) => a.topicSlug === topicSlug), [state.attempts, topicSlug])
  const q = mcqs[idx]
  const chosen = answers[idx]
  const answered = chosen !== null
  const score = answers.filter((a, i) => a === mcqs[i].answer).length

  const choose = (i: number) => {
    if (answered) return // never change after reveal
    setAnswers((prev) => prev.map((v, j) => (j === idx ? i : v)))
  }

  const finish = () => {
    const byDifficulty = { BASIC: { correct: 0, total: 0 }, INTERMEDIATE: { correct: 0, total: 0 }, ADVANCED: { correct: 0, total: 0 }, INTERVIEW: { correct: 0, total: 0 } } as Record<Difficulty, { correct: number; total: number }>
    mcqs.forEach((m, i) => {
      byDifficulty[m.difficulty].total++
      if (answers[i] === m.answer) byDifficulty[m.difficulty].correct++
    })
    const attempt: QuizAttempt = { topicSlug, score, byDifficulty, at: new Date().toISOString() }
    recordAttempt(attempt)
    setFinished(attempt)
    onFinish?.(attempt)
  }

  const retake = () => { setAnswers(mcqs.map(() => null)); setIdx(0); setFinished(null) }

  if (finished) {
    const pct = finished.score * 10
    const advice = adviceFor(finished)
    return (
      <div className="space-y-6">
        <div className="card overflow-hidden">
          <div className={clsx('p-8 text-center text-white', pct >= 80 ? 'bg-gradient-to-br from-emerald-500 to-teal-600' : pct >= 50 ? 'bg-gradient-to-br from-amber-500 to-orange-600' : 'bg-gradient-to-br from-rose-500 to-red-600')}>
            <Trophy className="mx-auto mb-2" size={36} />
            <div className="text-5xl font-extrabold">{finished.score}<span className="text-2xl opacity-80"> / 10</span></div>
            <div className="mt-1 opacity-90">{pct >= 80 ? 'Excellent work!' : pct >= 50 ? 'Good effort — a little more revision.' : 'Let\'s revise and try again.'}</div>
          </div>
          <div className="grid grid-cols-2 gap-px bg-slate-200 sm:grid-cols-4">
            {(Object.keys(finished.byDifficulty) as Difficulty[]).map((d) => (
              <div key={d} className="bg-white p-4 text-center">
                <LevelBadge level={d} />
                <div className="mt-2 text-xl font-bold">{finished.byDifficulty[d].correct}/{finished.byDifficulty[d].total}</div>
              </div>
            ))}
          </div>
        </div>
        <div className="card p-5">
          <div className="mb-3 font-bold text-ink-900">Personalised advice</div>
          <ul className="space-y-2">
            {advice.map((a, i) => (
              <li key={i} className={clsx('flex gap-2 rounded-lg p-3 text-sm', a.tone === 'good' ? 'bg-emerald-50 text-emerald-800' : a.tone === 'warn' ? 'bg-amber-50 text-amber-800' : 'bg-sky-50 text-sky-800')}>
                {a.tone === 'good' ? <ThumbsUp size={16} className="mt-0.5 shrink-0" /> : a.tone === 'warn' ? <AlertTriangle size={16} className="mt-0.5 shrink-0" /> : <Info size={16} className="mt-0.5 shrink-0" />}
                {a.text}
              </li>
            ))}
          </ul>
        </div>
        <div className="card p-5">
          <div className="mb-3 font-bold text-ink-900">Review your answers</div>
          <div className="space-y-2">
            {mcqs.map((m, i) => (
              <button key={i} onClick={() => { setFinished(null); setIdx(i) }} className="flex w-full items-center gap-3 rounded-lg border border-slate-100 p-3 text-left text-sm hover:bg-slate-50">
                {answers[i] === m.answer ? <CheckCircle2 className="shrink-0 text-emerald-500" size={18} /> : <XCircle className="shrink-0 text-rose-500" size={18} />}
                <span className="flex-1">{i + 1}. {m.question}</span>
                <LevelBadge level={m.difficulty} />
              </button>
            ))}
          </div>
        </div>
        <div className="flex flex-wrap gap-3">
          <button className="btn-primary" onClick={retake}><RotateCcw size={16} /> Retake quiz</button>
          {previous.length > 0 && <div className="self-center text-sm text-slate-500">Previous attempts: {previous.map((p) => p.score).join(', ')}</div>}
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3">
        <div className="flex flex-1 gap-1">
          {mcqs.map((m, i) => (
            <button key={i} onClick={() => setIdx(i)} className={clsx('h-2 flex-1 rounded-full transition', i === idx ? 'bg-brand-500' : answers[i] === null ? 'bg-slate-200' : answers[i] === m.answer ? 'bg-emerald-400' : 'bg-rose-400')} aria-label={`Question ${i + 1}`} />
          ))}
        </div>
        <span className="text-sm font-semibold text-slate-500">{idx + 1}/{mcqs.length}</span>
      </div>

      <motion.div key={idx} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="card p-6">
        <div className="mb-3 flex items-center gap-2">
          <LevelBadge level={q.difficulty} />
          <span className="text-xs text-slate-400">Question {idx + 1}</span>
        </div>
        <h3 className="text-lg font-semibold text-ink-900">{q.question}</h3>
        {q.code && <div className="mt-4"><CodeBlock code={q.code} /></div>}
        <div className="mt-5 grid gap-3">
          {q.options.map((opt, i) => {
            const isCorrect = i === q.answer
            const isChosen = i === chosen
            return (
              <button
                key={i}
                onClick={() => choose(i)}
                disabled={answered}
                className={clsx(
                  'flex items-start gap-3 rounded-xl border-2 p-4 text-left text-sm transition',
                  !answered && 'border-slate-200 hover:border-brand-300 hover:bg-brand-50/50',
                  answered && isCorrect && 'border-emerald-400 bg-emerald-50',
                  answered && isChosen && !isCorrect && 'border-rose-400 bg-rose-50',
                  answered && !isChosen && !isCorrect && 'border-slate-100 opacity-70',
                )}
              >
                <span className={clsx('flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-bold', answered && isCorrect ? 'bg-emerald-500 text-white' : answered && isChosen ? 'bg-rose-500 text-white' : 'bg-slate-100 text-slate-600')}>{LETTERS[i]}</span>
                <span className="flex-1 pt-1">{opt}</span>
                {answered && isCorrect && <CheckCircle2 className="shrink-0 text-emerald-500" size={20} />}
                {answered && isChosen && !isCorrect && <XCircle className="shrink-0 text-rose-500" size={20} />}
              </button>
            )
          })}
        </div>

        {answered && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mt-6 space-y-3">
            <div className={clsx('rounded-xl p-4 text-sm', chosen === q.answer ? 'bg-emerald-50 text-emerald-900' : 'bg-rose-50 text-rose-900')}>
              <div className="mb-1 font-bold">{chosen === q.answer ? '✅ Correct!' : `❌ Not quite. The correct answer is ${LETTERS[q.answer]}.`}</div>
              {q.explanation}
            </div>
            <div className="rounded-xl bg-slate-50 p-4 text-sm">
              <div className="mb-2 font-semibold text-slate-700">Why the other options are wrong</div>
              <ul className="space-y-1.5">
                {q.whyWrong.map((w, i) => i !== q.answer && (
                  <li key={i} className="flex gap-2 text-slate-600"><b className="text-slate-800">{LETTERS[i]}.</b> {w}</li>
                ))}
              </ul>
            </div>
          </motion.div>
        )}
      </motion.div>

      <div className="flex items-center justify-between">
        <span className="text-sm text-slate-500">{answers.filter((a) => a !== null).length} answered · {score} correct</span>
        {idx < mcqs.length - 1 ? (
          <button className="btn-primary" disabled={!answered} onClick={() => setIdx(idx + 1)}>Next question <ArrowRight size={16} /></button>
        ) : (
          <button className="btn-primary" disabled={answers.some((a) => a === null)} onClick={finish}>See my score <Trophy size={16} /></button>
        )}
      </div>
    </div>
  )
}
