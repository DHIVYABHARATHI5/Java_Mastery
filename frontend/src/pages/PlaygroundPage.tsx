import { useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { Loader2, Play, RotateCcw, ShieldCheck, Terminal } from 'lucide-react'
import clsx from 'clsx'
import { PageHeader } from '../components/ui'

const SAMPLES: Record<string, string> = {
  'Hello World': `public class Main {
    public static void main(String[] args) {
        System.out.println("Hello, Java 21!");
    }
}`,
  'Loops & conditions': `public class Main {
    public static void main(String[] args) {
        for (int i = 1; i <= 15; i++) {
            if (i % 15 == 0) System.out.println("FizzBuzz");
            else if (i % 3 == 0) System.out.println("Fizz");
            else if (i % 5 == 0) System.out.println("Buzz");
            else System.out.println(i);
        }
    }
}`,
  'OOP: inheritance': `public class Main {
    static class Animal {
        String sound() { return "..."; }
    }
    static class Dog extends Animal {
        @Override String sound() { return "Woof"; }
    }
    public static void main(String[] args) {
        Animal a = new Dog();          // runtime polymorphism
        System.out.println(a.sound()); // Woof
    }
}`,
  'HashMap word count': `import java.util.*;

public class Main {
    public static void main(String[] args) {
        String text = "java is fun and java is powerful";
        Map<String, Integer> count = new TreeMap<>();
        for (String w : text.split(" ")) count.merge(w, 1, Integer::sum);
        System.out.println(count);
    }
}`,
  'Streams': `import java.util.*;
import java.util.stream.*;

public class Main {
    record Employee(String name, String dept, double salary) {}

    public static void main(String[] args) {
        List<Employee> list = List.of(
            new Employee("Asha", "IT", 90000),
            new Employee("Ravi", "HR", 50000),
            new Employee("Meena", "IT", 120000));

        Map<String, Double> avg = list.stream()
            .collect(Collectors.groupingBy(Employee::dept, Collectors.averagingDouble(Employee::salary)));
        System.out.println(avg);
    }
}`,
  'Scanner input': `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String name = sc.nextLine();
        int age = sc.nextInt();
        System.out.println("Hi " + name + ", next year you will be " + (age + 1));
    }
}`,
}

interface RunResult { status: 'OK' | 'COMPILE_ERROR' | 'RUNTIME_ERROR' | 'TIMEOUT'; stdout: string; stderr: string; timeMs?: number }

export default function PlaygroundPage() {
  const location = useLocation() as { state?: { code?: string } }
  const [code, setCode] = useState(location.state?.code ?? SAMPLES['Hello World'])
  const [stdin, setStdin] = useState('Priya\n24')
  const [running, setRunning] = useState(false)
  const [result, setResult] = useState<RunResult | null>(null)
  const [error, setError] = useState<string | null>(null)
  const gutter = useRef<HTMLDivElement>(null)

  const run = async () => {
    setRunning(true); setResult(null); setError(null)
    try {
      const res = await fetch('/api/code/run', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ source: code, stdin }) })
      if (!res.ok) throw new Error(`Runner responded with HTTP ${res.status}`)
      setResult(await res.json())
    } catch {
      setError('The secure Java runner is not connected yet. It is built in Phase 5 (Spring Boot API → isolated sandbox container). Your code and the editor work now; execution will light up once the backend is running on port 8080.')
    } finally {
      setRunning(false)
    }
  }

  const onKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Tab') {
      e.preventDefault()
      const t = e.currentTarget
      const { selectionStart: s, selectionEnd: en } = t
      const next = code.slice(0, s) + '    ' + code.slice(en)
      setCode(next)
      requestAnimationFrame(() => { t.selectionStart = t.selectionEnd = s + 4 })
    }
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') run()
  }

  const lines = code.split('\n').length

  return (
    <div>
      <PageHeader icon={<Terminal />} title="Java Code Playground" subtitle="Write, edit and run Java 21 code. Code runs in an isolated sandbox — never on the application server." />
      <div className="mb-4 flex flex-wrap gap-2">
        {Object.keys(SAMPLES).map((k) => (
          <button key={k} onClick={() => { setCode(SAMPLES[k]); setResult(null); setError(null) }} className="chip bg-white px-3 py-1.5 text-slate-700 shadow-sm ring-1 ring-slate-200 hover:bg-brand-50 hover:text-brand-700">{k}</button>
        ))}
      </div>
      <div className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
        <div className="overflow-hidden rounded-2xl border border-slate-800 bg-[#0f111a]">
          <div className="flex items-center justify-between border-b border-slate-800 px-4 py-2">
            <span className="font-mono text-xs text-slate-400">Main.java · Java 21</span>
            <div className="flex gap-2">
              <button onClick={() => setCode(SAMPLES['Hello World'])} className="flex items-center gap-1 rounded px-2 py-1 text-xs text-slate-400 hover:bg-slate-800 hover:text-white"><RotateCcw size={13} /> Reset</button>
              <button onClick={run} disabled={running} className="btn-primary py-1.5">{running ? <Loader2 className="animate-spin" size={15} /> : <Play size={15} />} Run <span className="hidden text-[10px] opacity-70 sm:inline">Ctrl+↵</span></button>
            </div>
          </div>
          <div className="flex h-[480px]">
            <div ref={gutter} className="select-none overflow-hidden py-3 pr-3 text-right font-mono text-[13px] leading-6 text-slate-600" style={{ width: 48 }}>
              {Array.from({ length: lines }, (_, i) => <div key={i}>{i + 1}</div>)}
            </div>
            <textarea
              value={code}
              onChange={(e) => setCode(e.target.value)}
              onKeyDown={onKeyDown}
              onScroll={(e) => { if (gutter.current) gutter.current.scrollTop = e.currentTarget.scrollTop }}
              spellCheck={false}
              className="flex-1 resize-none bg-transparent py-3 pr-4 font-mono text-[13px] leading-6 text-slate-100 outline-none"
            />
          </div>
        </div>
        <div className="flex flex-col gap-4">
          <div className="card p-4">
            <div className="mb-2 text-sm font-semibold text-slate-700">Standard input (stdin)</div>
            <textarea value={stdin} onChange={(e) => setStdin(e.target.value)} rows={3} className="w-full rounded-lg border border-slate-200 p-2 font-mono text-sm outline-none focus:border-brand-400" />
          </div>
          <div className="flex-1 overflow-hidden rounded-2xl bg-ink-900">
            <div className="flex items-center justify-between border-b border-slate-700 px-4 py-2 text-xs text-slate-400">
              <span>Output</span>
              {result && <span className={clsx('chip', result.status === 'OK' ? 'bg-emerald-500/20 text-emerald-300' : 'bg-rose-500/20 text-rose-300')}>{result.status.replace('_', ' ')}{result.timeMs !== undefined && ` · ${result.timeMs} ms`}</span>}
            </div>
            <pre className="min-h-[220px] whitespace-pre-wrap p-4 font-mono text-sm">
              {running && <span className="text-slate-400">Compiling and running…</span>}
              {result?.stdout && <span className="text-emerald-300">{result.stdout}</span>}
              {result?.stderr && <span className="text-rose-300">{result.stderr}</span>}
              {error && <span className="text-amber-300">{error}</span>}
              {!running && !result && !error && <span className="text-slate-500">Press Run to see the output here.</span>}
            </pre>
          </div>
          <div className="flex gap-2 rounded-xl bg-emerald-50 p-3 text-xs text-emerald-800">
            <ShieldCheck size={16} className="shrink-0" />
            Planned sandbox limits (Phase 5): no network, read-only file system, 256 MB memory, 5 seconds per run.
          </div>
        </div>
      </div>
    </div>
  )
}
