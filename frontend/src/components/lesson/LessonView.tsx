import { useState, type ReactNode } from 'react'
import { motion } from 'framer-motion'
import { AlertTriangle, Baby, BookOpen, Briefcase, Cog, Footprints, Globe, HelpCircle, Lightbulb, ListChecks, MessageSquare, Network, PlayCircle, Sparkles, Target, Workflow } from 'lucide-react'
import clsx from 'clsx'
import type { Lesson } from '../../content/types'
import { CodeBlock, parseRange } from '../ui/CodeBlock'
import { ANIMATIONS } from '../animations/scenes'
import { QuizEngine } from '../quiz/QuizEngine'

export const LESSON_SECTIONS = [
  { id: 'simple', label: '1. Explain like I am 8' },
  { id: 'definition', label: '2. Simple definition' },
  { id: 'why', label: '3. Why do we need it?' },
  { id: 'real-world', label: '4. Real-world example' },
  { id: 'internal', label: '5. How it works inside' },
  { id: 'syntax', label: '6. Syntax' },
  { id: 'example', label: '7. Code, line by line' },
  { id: 'execution', label: '8. Step-by-step execution' },
  { id: 'animation', label: '9. Animated explanation' },
  { id: 'diagram', label: '10. Diagram' },
  { id: 'mistakes', label: '11. Common mistakes' },
  { id: 'usage', label: '12. Real-time usage' },
  { id: 'interview', label: '13. Interview Q&A' },
  { id: 'quiz', label: '14. MCQ test (10)' },
]

function Section({ id, icon, title, children, tone }: { id: string; icon: ReactNode; title: string; children: ReactNode; tone?: string }) {
  return (
    <section id={id} className="scroll-mt-24">
      <div className={clsx('card p-6', tone)}>
        <h2 className="section-title mb-4"><span className="text-brand-500">{icon}</span>{title}</h2>
        {children}
      </div>
    </section>
  )
}

export function LessonView({ lesson }: { lesson: Lesson }) {
  const [simpler, setSimpler] = useState(false)
  const [activeNote, setActiveNote] = useState<number | null>(null)
  const [execStep, setExecStep] = useState(0)
  const Anim = lesson.animation ? ANIMATIONS[lesson.animation].Component : null
  const hlLines = activeNote !== null && lesson.example.lineByLine ? parseRange(lesson.example.lineByLine[activeNote].lines) : []

  return (
    <div className="space-y-6">
      <Section id="simple" icon={<Baby size={22} />} title="Explain like I am 8" tone="bg-gradient-to-br from-amber-50 to-white">
        <p className="text-[17px] leading-8 text-slate-700">{lesson.kidExplanation}</p>
        <button onClick={() => setSimpler(!simpler)} className="mt-4 inline-flex items-center gap-2 rounded-lg bg-amber-100 px-3 py-2 text-sm font-semibold text-amber-800 hover:bg-amber-200">
          <HelpCircle size={16} /> {simpler ? 'Hide simpler explanation' : 'I still don\'t get it — explain even simpler'}
        </button>
        {simpler && (
          <motion.p initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="mt-4 rounded-xl border border-amber-200 bg-white p-4 leading-7 text-slate-700">
            {lesson.simplerExplanation}
          </motion.p>
        )}
      </Section>

      <Section id="definition" icon={<BookOpen size={22} />} title="Simple technical definition">
        <p className="leading-7 text-slate-700">{lesson.definition}</p>
        <div className="mt-4 grid gap-2 sm:grid-cols-2">
          {lesson.keyDefinitions.map((d) => (
            <div key={d.term} className="rounded-lg bg-slate-50 p-3 text-sm"><b className="text-ink-900">{d.term}:</b> <span className="text-slate-600">{d.meaning}</span></div>
          ))}
        </div>
      </Section>

      <Section id="why" icon={<Target size={22} />} title="Why do we need it?">
        <ul className="space-y-2">
          {lesson.why.map((w, i) => (
            <li key={i} className="flex gap-3 text-slate-700"><span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand-100 text-[11px] font-bold text-brand-700">{i + 1}</span>{w}</li>
          ))}
        </ul>
      </Section>

      <Section id="real-world" icon={<Globe size={22} />} title={`Real-world example: ${lesson.realWorld.title}`} tone="bg-gradient-to-br from-sky-50 to-white">
        <p className="leading-7 text-slate-700">{lesson.realWorld.text}</p>
      </Section>

      <Section id="internal" icon={<Cog size={22} />} title="How it works internally">
        <ol className="relative space-y-4 border-l-2 border-brand-200 pl-6">
          {lesson.internal.map((t, i) => (
            <li key={i} className="relative text-slate-700">
              <span className="absolute -left-[33px] flex h-6 w-6 items-center justify-center rounded-full bg-brand-500 text-xs font-bold text-white">{i + 1}</span>
              {t}
            </li>
          ))}
        </ol>
      </Section>

      {lesson.syntax && (
        <Section id="syntax" icon={<Sparkles size={22} />} title="Syntax">
          <CodeBlock code={lesson.syntax.code} title="syntax" language={lesson.syntax.language ?? (lesson.syntax.code.startsWith('#') ? 'bash' : 'java')} />
          {lesson.syntax.note && <p className="mt-3 flex gap-2 rounded-lg bg-sky-50 p-3 text-sm text-sky-900"><Lightbulb size={16} className="mt-0.5 shrink-0" />{lesson.syntax.note}</p>}
        </Section>
      )}

      <Section id="example" icon={<PlayCircle size={22} />} title={`${lesson.example.language === 'sql' ? 'SQL' : 'Java'} example: ${lesson.example.title}`}>
        <p className="mb-3 text-sm text-slate-500">Click an explanation on the right to highlight its line(s) in the code.</p>
        <div className="grid gap-4 xl:grid-cols-[1.2fr_1fr]">
          <div className="space-y-3">
            {lesson.example.language === 'sql' ? (
              <CodeBlock code={lesson.example.code} highlightLines={hlLines} language="sql" title="example.sql" />
            ) : (
              <CodeBlock code={lesson.example.code} highlightLines={hlLines} runnable title={`${lesson.example.code.match(/class (\w+)/)?.[1] ?? 'Main'}.java`} />
            )}
            {lesson.example.output && (
              <div className="rounded-xl bg-ink-900 p-4 font-mono text-sm text-emerald-300">
                <div className="mb-1 text-xs text-slate-400">Output</div>
                <pre className="whitespace-pre-wrap">{lesson.example.output}</pre>
              </div>
            )}
          </div>
          <ul className="space-y-2">
            {lesson.example.lineByLine?.map((n, i) => (
              <li key={i}>
                <button onClick={() => setActiveNote(activeNote === i ? null : i)} className={clsx('w-full rounded-lg border p-3 text-left text-sm transition', activeNote === i ? 'border-brand-400 bg-brand-50' : 'border-slate-200 hover:bg-slate-50')}>
                  <span className="mr-2 rounded bg-slate-800 px-1.5 py-0.5 font-mono text-[11px] text-white">L{n.lines}</span>
                  <span className="text-slate-700">{n.text}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </Section>

      <Section id="execution" icon={<Footprints size={22} />} title="Program execution, step by step">
        <div className="space-y-2">
          {lesson.execution.map((t, i) => (
            <motion.div key={i} animate={{ opacity: i <= execStep ? 1 : 0.35 }} className={clsx('flex gap-3 rounded-lg p-3 text-sm', i === execStep ? 'bg-brand-50 ring-1 ring-brand-300' : 'bg-slate-50')}>
              <span className={clsx('flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold', i <= execStep ? 'bg-brand-500 text-white' : 'bg-slate-200 text-slate-500')}>{i + 1}</span>
              <span className="pt-0.5 text-slate-700">{t}</span>
            </motion.div>
          ))}
        </div>
        <div className="mt-4 flex gap-2">
          <button className="btn-ghost" onClick={() => setExecStep(0)}>Restart</button>
          <button className="btn-ghost" disabled={execStep === 0} onClick={() => setExecStep((s) => s - 1)}>Previous</button>
          <button className="btn-primary" disabled={execStep === lesson.execution.length - 1} onClick={() => setExecStep((s) => s + 1)}>Next step</button>
        </div>
      </Section>

      {Anim && (
        <Section id="animation" icon={<Workflow size={22} />} title={`Animated: ${ANIMATIONS[lesson.animation!].title}`}>
          <Anim />
        </Section>
      )}

      {lesson.diagram && (
        <Section id="diagram" icon={<Network size={22} />} title={`Diagram: ${lesson.diagram.title}`}>
          <pre className="overflow-x-auto rounded-xl bg-slate-50 p-4 font-mono text-[12px] leading-5 text-slate-700">{lesson.diagram.ascii}</pre>
        </Section>
      )}

      <Section id="mistakes" icon={<AlertTriangle size={22} />} title="Common mistakes">
        <div className="space-y-3">
          {lesson.mistakes.map((m, i) => (
            <div key={i} className="grid gap-2 rounded-xl border border-slate-200 p-4 text-sm md:grid-cols-2">
              <div className="flex gap-2 text-rose-700"><span className="font-bold">✗</span>{m.mistake}</div>
              <div className="flex gap-2 text-emerald-700"><span className="font-bold">✓</span>{m.fix}</div>
            </div>
          ))}
        </div>
      </Section>

      <Section id="usage" icon={<Briefcase size={22} />} title="Where is this used in real projects?">
        <ul className="grid gap-2 md:grid-cols-2">
          {lesson.realTimeUsage.map((u, i) => <li key={i} className="rounded-lg bg-slate-50 p-3 text-sm text-slate-700">{u}</li>)}
        </ul>
      </Section>

      <Section id="interview" icon={<MessageSquare size={22} />} title="Interview questions & answers">
        <div className="space-y-3">
          {lesson.interview.map((qa, i) => (
            <details key={i} className="group rounded-xl border border-slate-200 p-4 open:bg-slate-50">
              <summary className="cursor-pointer list-none font-semibold text-ink-900">
                <span className="mr-2 text-brand-500">Q{i + 1}.</span>{qa.q}
              </summary>
              <p className="mt-3 leading-7 text-slate-700">{qa.a}</p>
              {qa.followUps && (
                <div className="mt-3 text-sm">
                  <div className="font-semibold text-slate-600">Possible follow-ups:</div>
                  <ul className="ml-5 list-disc text-slate-600">{qa.followUps.map((f) => <li key={f}>{f}</li>)}</ul>
                </div>
              )}
            </details>
          ))}
        </div>
      </Section>

      <Section id="quiz" icon={<ListChecks size={22} />} title="Test yourself — 10 MCQs">
        <p className="mb-4 text-sm text-slate-500">Q1–3 basic · Q4–6 intermediate · Q7–8 advanced · Q9–10 interview level. The answer is revealed only after you choose.</p>
        <QuizEngine topicSlug={lesson.slug} mcqs={lesson.mcqs} />
      </Section>
    </div>
  )
}
