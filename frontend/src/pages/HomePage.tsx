import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowRight, Baby, Code2, GraduationCap, ListChecks, MessageSquare, Workflow, Terminal, Trophy, Brain } from 'lucide-react'
import { MODULES, TOTAL_TOPICS } from '../content/syllabus'
import { ModuleIcon, LevelBadge } from '../components/ui'
import { useProgress } from '../store/progress'
import { continueTopic } from '../lib/analytics'

const FEATURES = [
  { icon: <Baby />, title: 'Explained like you are 8', text: 'Every topic starts with a story, then goes deeper — 14 steps from "what is it" to interview level.' },
  { icon: <Workflow />, title: 'Animated diagrams', text: 'Watch the JVM, HashMap, Streams, threads and Spring Boot work — play, pause and step through.' },
  { icon: <ListChecks />, title: '10 MCQs per topic', text: 'Basic → interview level, with explanations for every option and adaptive advice.' },
  { icon: <Terminal />, title: 'Code playground', text: 'Edit and run Java 21 code in a secure sandbox, with sample programs.' },
  { icon: <Code2 />, title: 'Daily coding challenge', text: '5 problems a day with logic, dry runs and time/space complexity.' },
  { icon: <MessageSquare />, title: 'Mock interviews', text: '30-minute timed interview, one question at a time, with answer evaluation.' },
]

export default function HomePage() {
  const { state } = useProgress()
  const cont = continueTopic(state)
  return (
    <div className="space-y-20">
      <section className="relative overflow-hidden rounded-3xl bg-ink-900 px-6 py-16 text-white md:px-14">
        <div className="pointer-events-none absolute -right-20 -top-20 h-80 w-80 rounded-full bg-brand-500/30 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 left-1/3 h-80 w-80 rounded-full bg-red-500/20 blur-3xl" />
        <div className="relative grid items-center gap-10 lg:grid-cols-2">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <span className="chip bg-white/10 text-brand-200">Zero → Java Developer → Interview ready</span>
            <h1 className="mt-5 text-4xl font-extrabold leading-tight md:text-6xl">Learn Java the way it <span className="text-brand-400">finally makes sense.</span></h1>
            <p className="mt-5 max-w-xl text-lg text-slate-300">
              {MODULES.length} modules, {TOTAL_TOPICS} topics — from "What is Java?" to Spring Boot microservices — with simple explanations, animations, code you can run, MCQs and real interview questions.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to={`/topic/${cont.slug}`} className="btn-primary px-6 py-3 text-base">{state.recent.length ? 'Continue learning' : 'Start learning free'} <ArrowRight size={18} /></Link>
              <Link to="/syllabus" className="btn border border-white/20 px-6 py-3 text-base text-white hover:bg-white/10">View syllabus</Link>
            </div>
          </motion.div>
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.15 }} className="rounded-2xl border border-white/10 bg-[#0f111a] p-5 font-mono text-sm shadow-2xl">
            <div className="mb-3 flex gap-1.5"><span className="h-3 w-3 rounded-full bg-red-400" /><span className="h-3 w-3 rounded-full bg-yellow-400" /><span className="h-3 w-3 rounded-full bg-green-400" /></div>
            <pre className="leading-6 text-slate-300">
<span className="tok-kw">public class</span> <span className="tok-type">YourJourney</span> {'{'}{'\n'}
{'  '}<span className="tok-kw">public static void</span> main(<span className="tok-type">String</span>[] args) {'{'}{'\n'}
{'    '}<span className="tok-type">List</span>&lt;<span className="tok-type">String</span>&gt; skills = <span className="tok-type">List</span>.of({'\n'}
{'      '}<span className="tok-str">"Core Java"</span>, <span className="tok-str">"OOP"</span>, <span className="tok-str">"Collections"</span>,{'\n'}
{'      '}<span className="tok-str">"Streams"</span>, <span className="tok-str">"Spring Boot"</span>);{'\n'}
{'    '}skills.forEach(s -&gt; learn(s));{'\n'}
{'    '}<span className="tok-type">System</span>.out.println(<span className="tok-str">"Hired! 🎉"</span>);{'\n'}
{'  }'}{'\n'}
{'}'}
            </pre>
          </motion.div>
        </div>
      </section>

      <section>
        <h2 className="text-center text-3xl font-extrabold text-ink-900">Everything you need to clear a Java interview</h2>
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f) => (
            <div key={f.title} className="card p-6 transition hover:-translate-y-1 hover:shadow-md">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-600">{f.icon}</div>
              <div className="mt-4 font-bold text-ink-900">{f.title}</div>
              <p className="mt-1 text-sm text-slate-600">{f.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section>
        <div className="flex items-end justify-between">
          <h2 className="text-3xl font-extrabold text-ink-900">Your learning path</h2>
          <Link to="/syllabus" className="text-sm font-semibold text-brand-600 hover:underline">Full syllabus →</Link>
        </div>
        <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {MODULES.map((m) => (
            <Link key={m.number} to={`/topic/${m.topics[0].slug}`} className="card group flex gap-4 p-5 hover:border-brand-300">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-600 group-hover:bg-brand-500 group-hover:text-white"><ModuleIcon name={m.icon} /></div>
              <div>
                <div className="text-xs font-semibold text-slate-400">MODULE {m.number}</div>
                <div className="font-bold text-ink-900">{m.title}</div>
                <div className="mt-1 flex items-center gap-2 text-xs text-slate-500"><LevelBadge level={m.level} /> {m.topics.length} topics</div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="grid gap-5 md:grid-cols-3">
        {[
          { to: '/practice', icon: <Trophy />, t: 'Daily coding challenge', d: '5 problems today, easy → hard.' },
          { to: '/interview', icon: <GraduationCap />, t: 'Mock interview', d: '30 minutes, one question at a time.' },
          { to: '/animations', icon: <Brain />, t: 'Visual memory mode', d: 'Revise HashMap, JVM, Streams, Threads, Spring Boot.' },
        ].map((c) => (
          <Link key={c.to} to={c.to} className="card flex items-center gap-4 bg-gradient-to-br from-white to-brand-50 p-6 hover:border-brand-300">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-500 text-white">{c.icon}</div>
            <div><div className="font-bold text-ink-900">{c.t}</div><div className="text-sm text-slate-600">{c.d}</div></div>
          </Link>
        ))}
      </section>
    </div>
  )
}
