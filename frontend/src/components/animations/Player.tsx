import { useEffect, useState, type ReactNode } from 'react'
import { ChevronLeft, ChevronRight, Pause, Play, RotateCcw } from 'lucide-react'
import { AnimatePresence, motion } from 'framer-motion'
import clsx from 'clsx'

export interface Step { title: string; text: string }

interface Props {
  steps: Step[]
  interval?: number
  children: (step: number) => ReactNode
  compact?: boolean
}

/** Step-based animation player: play, pause, restart, previous and next. */
export function Player({ steps, interval = 2800, children, compact }: Props) {
  const [step, setStep] = useState(0)
  const [playing, setPlaying] = useState(false)
  const last = steps.length - 1

  useEffect(() => {
    if (!playing) return
    if (step >= last) { setPlaying(false); return }
    const t = setTimeout(() => setStep((s) => s + 1), interval)
    return () => clearTimeout(t)
  }, [playing, step, last, interval])

  const play = () => { if (step >= last) setStep(0); setPlaying(true) }

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
      <div className={clsx('relative bg-gradient-to-br from-slate-50 to-orange-50/40', compact ? 'min-h-[260px] p-4' : 'min-h-[320px] p-6')}>
        {children(step)}
      </div>
      <div className="border-t border-slate-200 p-4">
        <AnimatePresence mode="wait">
          <motion.div key={step} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.2 }}>
            <div className="text-xs font-semibold uppercase tracking-wide text-brand-600">Step {step + 1} of {steps.length}</div>
            <div className="mt-1 font-bold text-ink-900">{steps[step].title}</div>
            <p className="mt-1 text-sm text-slate-600">{steps[step].text}</p>
          </motion.div>
        </AnimatePresence>
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <button className="btn-ghost px-3" onClick={() => { setPlaying(false); setStep(0) }} title="Restart"><RotateCcw size={16} /></button>
          <button className="btn-ghost px-3" onClick={() => { setPlaying(false); setStep((s) => Math.max(0, s - 1)) }} disabled={step === 0} title="Previous step"><ChevronLeft size={16} /></button>
          {playing ? (
            <button className="btn-primary" onClick={() => setPlaying(false)}><Pause size={16} /> Pause</button>
          ) : (
            <button className="btn-primary" onClick={play}><Play size={16} /> {step >= last ? 'Replay' : 'Play'}</button>
          )}
          <button className="btn-ghost px-3" onClick={() => { setPlaying(false); setStep((s) => Math.min(last, s + 1)) }} disabled={step === last} title="Next step"><ChevronRight size={16} /></button>
          <div className="ml-auto flex gap-1.5">
            {steps.map((_, i) => (
              <button key={i} onClick={() => { setPlaying(false); setStep(i) }} className={clsx('h-2 rounded-full transition-all', i === step ? 'w-6 bg-brand-500' : i < step ? 'w-2 bg-brand-200' : 'w-2 bg-slate-200')} aria-label={`Go to step ${i + 1}`} />
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

/** A labelled box that lights up when active. */
export function Node({ active, done, children, className }: { active?: boolean; done?: boolean; children: ReactNode; className?: string }) {
  return (
    <motion.div
      animate={{ scale: active ? 1.06 : 1 }}
      className={clsx(
        'rounded-xl border-2 px-3 py-2 text-center text-sm font-semibold shadow-sm transition-colors duration-300',
        active ? 'border-brand-500 bg-brand-500 text-white shadow-brand-200 shadow-lg' : done ? 'border-brand-200 bg-brand-50 text-brand-700' : 'border-slate-200 bg-white text-slate-500',
        className,
      )}
    >
      {children}
    </motion.div>
  )
}

export function Arrow({ active, vertical, label }: { active?: boolean; vertical?: boolean; label?: string }) {
  return (
    <div className={clsx('flex items-center justify-center text-xs', vertical ? 'flex-col py-1' : 'px-1')}>
      <div className={clsx('relative overflow-hidden rounded-full', vertical ? 'h-6 w-1' : 'h-1 w-8 md:w-12', active ? 'bg-brand-200' : 'bg-slate-200')}>
        {active && (
          <motion.div
            className={clsx('absolute rounded-full bg-brand-500', vertical ? 'h-2 w-1' : 'h-1 w-3')}
            initial={vertical ? { top: 0 } : { left: 0 }}
            animate={vertical ? { top: '100%' } : { left: '100%' }}
            transition={{ repeat: Infinity, duration: 0.9, ease: 'linear' }}
          />
        )}
      </div>
      {label && <span className="mt-1 whitespace-nowrap text-[10px] text-slate-500">{label}</span>}
    </div>
  )
}
