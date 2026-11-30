import { AnimatePresence, motion } from 'framer-motion'
import clsx from 'clsx'
import { Arrow, Node, Player, type Step } from './Player'
import type { AnimationId } from '../../content/types'

/* ---------------------------------------------------------------- JVM */
const JVM_STEPS: Step[] = [
  { title: 'You write source code', text: 'Hello.java is plain text that humans can read. Computers cannot run it directly.' },
  { title: 'javac compiles it', text: 'The compiler checks syntax and types. If there are errors, it stops here and shows compilation errors.' },
  { title: 'Bytecode is created', text: 'Hello.class contains bytecode — the same file works on every operating system.' },
  { title: 'ClassLoader loads the class', text: '"java Hello" starts the JVM. The ClassLoader reads Hello.class into memory (Method Area / Metaspace).' },
  { title: 'Bytecode verifier', text: 'Checks the bytecode is safe: valid instructions, correct types, no illegal memory access.' },
  { title: 'Interpreter + JIT execute', text: 'The interpreter runs bytecode instruction by instruction. Hot methods are compiled by the JIT into native machine code.' },
  { title: 'Output on any OS', text: 'The CPU runs machine code and "Hello, Java!" appears — on Windows, Linux or macOS.' },
]
function JvmFlow({ compact }: { compact?: boolean }) {
  const nodes = ['Hello.java', 'javac', 'Hello.class', 'ClassLoader', 'Verifier', 'Interpreter + JIT', 'Output']
  return (
    <Player steps={JVM_STEPS} compact={compact}>
      {(s) => (
        <div className="flex h-full flex-col items-center justify-center gap-6">
          <div className="flex flex-wrap items-center justify-center gap-y-4">
            {nodes.map((n, i) => (
              <div key={n} className="flex items-center">
                <Node active={i === s} done={i < s} className={i >= 3 && i <= 5 ? 'ring-2 ring-offset-2 ring-sky-100' : ''}>{n}</Node>
                {i < nodes.length - 1 && <Arrow active={i === s - 1 || i === s} />}
              </div>
            ))}
          </div>
          <div className="flex gap-2 text-xs text-slate-500">
            <span className="rounded bg-sky-50 px-2 py-1 text-sky-700">Blue ring = inside the JVM</span>
          </div>
          <AnimatePresence mode="wait">
            {s === 0 && <motion.pre key="src" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="rounded-lg bg-[#0f111a] p-3 font-mono text-xs text-slate-200">{'System.out.println("Hello, Java!");'}</motion.pre>}
            {s === 2 && <motion.pre key="bc" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="rounded-lg bg-[#0f111a] p-3 font-mono text-xs text-emerald-300">{'getstatic  java/lang/System.out\nldc        "Hello, Java!"\ninvokevirtual println'}</motion.pre>}
            {s === 6 && (
              <motion.div key="os" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="flex gap-3">
                {['Windows', 'Linux', 'macOS'].map((os) => <div key={os} className="rounded-lg bg-white px-3 py-2 text-xs shadow"><b>{os}</b><div className="font-mono text-emerald-600">Hello, Java!</div></div>)}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}
    </Player>
  )
}

/* ---------------------------------------------------------------- HashMap */
const HM_STEPS: Step[] = [
  { title: 'An empty HashMap', text: 'Internally a HashMap is an array of "buckets". Default capacity is 16; here we show 8 to keep it simple.' },
  { title: 'put("kiwi", 10) → hashCode()', text: '"kiwi".hashCode() returns a number. Java spreads its bits (h ^ h>>>16) to reduce collisions.' },
  { title: 'Bucket index = hash & (n − 1)', text: 'With n = 8, the index is hash & 7 → bucket 2. The entry (key, value, hash, next) is stored there.' },
  { title: 'put("mango", 25) → bucket 7', text: 'A different key usually lands in a different bucket — O(1) insert.' },
  { title: 'put("lemon", 40) → collision!', text: '"lemon" also maps to bucket 2. Java compares keys with equals(); they differ, so a new node is linked after "kiwi".' },
  { title: 'get("lemon")', text: 'Compute hash → bucket 2 → walk the chain: "kiwi".equals("lemon")? no → "lemon"? yes → return 40.' },
  { title: 'Treeify & resize', text: 'If a chain grows beyond 8 nodes (and capacity ≥ 64) it becomes a red-black tree (O(log n)). When size > capacity × 0.75 the table doubles and entries are redistributed.' },
]
function HashMapViz({ compact }: { compact?: boolean }) {
  const buckets = Array.from({ length: 8 }, (_, i) => i)
  const entries = (s: number) => {
    const e: Record<number, { k: string; v: number; hl?: boolean }[]> = {}
    if (s >= 2) e[2] = [{ k: 'kiwi', v: 10 }]
    if (s >= 3) e[7] = [{ k: 'mango', v: 25 }]
    if (s >= 4) e[2] = [...e[2], { k: 'lemon', v: 40, hl: s === 4 || s === 5 }]
    return e
  }
  return (
    <Player steps={HM_STEPS} compact={compact}>
      {(s) => {
        const e = entries(s)
        const key = ['', 'kiwi', 'kiwi', 'mango', 'lemon', 'lemon', ''][s]
        const target = s === 2 ? 2 : s === 3 ? 7 : s >= 4 && s <= 5 ? 2 : -1
        return (
          <div className="flex flex-col gap-5 md:flex-row md:items-start">
            <div className="min-w-[210px] space-y-2">
              {key && (
                <motion.div key={s} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} className="rounded-xl bg-white p-3 text-sm shadow">
                  <div className="font-mono text-ink-900">{s === 5 ? 'get' : 'put'}("{key}"{s === 5 ? '' : ', …'})</div>
                  {s >= 1 && <div className="mt-1 text-xs text-slate-500">hashCode() → <span className="font-mono text-violet-600">{key === 'mango' ? '103662530' : key === 'kiwi' ? '3292336' : '102857459'}</span></div>}
                  {s >= 2 && <div className="text-xs text-slate-500">index = hash &amp; 7 → <b className="text-brand-600">{target}</b></div>}
                  {s === 5 && <div className="mt-1 text-xs font-semibold text-emerald-600">found → 40</div>}
                </motion.div>
              )}
              {s === 6 && <div className="rounded-xl bg-white p-3 text-xs text-slate-600 shadow">load factor = 0.75<br />threshold = 16 × 0.75 = 12<br />13th entry → resize to 32</div>}
            </div>
            <div className="flex-1 space-y-1.5">
              {buckets.map((b) => (
                <div key={b} className="flex items-center gap-2">
                  <div className={clsx('flex h-9 w-12 shrink-0 items-center justify-center rounded-lg border-2 font-mono text-xs font-bold transition-colors', b === target ? 'border-brand-500 bg-brand-50 text-brand-700' : 'border-slate-200 bg-white text-slate-400')}>[{b}]</div>
                  <AnimatePresence>
                    {(e[b] ?? []).map((n, i) => (
                      <motion.div key={n.k} initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} className="flex items-center gap-2">
                        {i > 0 && <span className="text-slate-400">→</span>}
                        <div className={clsx('rounded-lg border px-2 py-1 font-mono text-xs', n.hl ? 'border-rose-300 bg-rose-50 text-rose-700' : 'border-emerald-200 bg-emerald-50 text-emerald-800')}>{n.k}={n.v}</div>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                  {s === 6 && b === 2 && <span className="text-[11px] text-violet-600">8+ nodes → red-black tree</span>}
                </div>
              ))}
            </div>
          </div>
        )
      }}
    </Player>
  )
}

/* ---------------------------------------------------------------- ArrayList */
const AL_STEPS: Step[] = [
  { title: 'new ArrayList<>()', text: 'Backed by an Object[] array. The first add creates capacity 10 (we show 4 to keep it small).' },
  { title: 'add("A"), add("B"), add("C")', text: 'Each add puts the element at index size and increments size — amortised O(1).' },
  { title: 'add("D") fills the array', text: 'size == capacity now. The next add needs more room.' },
  { title: 'add("E") → grow by 1.5×', text: 'A new array of capacity 4 + 4/2 = 6 is created and elements are copied (Arrays.copyOf). This copy is O(n).' },
  { title: 'get(2)', text: 'Direct index access: elementData[2] → "C" in O(1). This is why ArrayList is great for reading.' },
  { title: 'remove(1)', text: 'Removing "B" shifts every later element one place left (System.arraycopy) — O(n).' },
]
function ArrayListViz({ compact }: { compact?: boolean }) {
  const state = (s: number) => {
    if (s === 0) return { cap: 4, items: [] as string[] }
    if (s === 1) return { cap: 4, items: ['A', 'B', 'C'] }
    if (s === 2) return { cap: 4, items: ['A', 'B', 'C', 'D'] }
    if (s === 3 || s === 4) return { cap: 6, items: ['A', 'B', 'C', 'D', 'E'] }
    return { cap: 6, items: ['A', 'C', 'D', 'E'] }
  }
  return (
    <Player steps={AL_STEPS} compact={compact}>
      {(s) => {
        const { cap, items } = state(s)
        return (
          <div className="flex h-full flex-col items-center justify-center gap-6">
            <div className="text-sm text-slate-500">size = <b className="text-ink-900">{items.length}</b> · capacity = <b className="text-ink-900">{cap}</b></div>
            <motion.div layout className="flex gap-2">
              {Array.from({ length: cap }, (_, i) => (
                <motion.div layout key={`slot-${i}`} className="flex flex-col items-center gap-1">
                  <div className={clsx('flex h-14 w-14 items-center justify-center rounded-xl border-2 text-lg font-bold', i < items.length ? 'border-brand-400 bg-white' : 'border-dashed border-slate-300 bg-slate-50', s === 4 && i === 2 && 'ring-4 ring-emerald-300')}>
                    <AnimatePresence mode="popLayout">
                      {items[i] && <motion.span key={items[i]} layout initial={{ y: -20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ opacity: 0 }}>{items[i]}</motion.span>}
                    </AnimatePresence>
                  </div>
                  <span className="font-mono text-[10px] text-slate-400">[{i}]</span>
                </motion.div>
              ))}
            </motion.div>
            {s === 3 && <div className="rounded-lg bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-700">newCapacity = oldCapacity + (oldCapacity &gt;&gt; 1)</div>}
            {s === 5 && <div className="rounded-lg bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700">"B" removed — C, D, E shifted left</div>}
          </div>
        )
      }}
    </Player>
  )
}

/* ---------------------------------------------------------------- Stream */
const ST_STEPS: Step[] = [
  { title: 'Source: list.stream()', text: 'List.of(1, 2, 3, 4, 5, 6) becomes a stream. Nothing happens yet — streams are lazy.' },
  { title: 'filter(n -> n % 2 == 0)', text: 'Only even numbers pass. 1, 3 and 5 are dropped.' },
  { title: 'map(n -> n * 10)', text: 'Every remaining element is transformed: 2→20, 4→40, 6→60.' },
  { title: 'collect(Collectors.toList())', text: 'The terminal operation triggers the whole pipeline and gathers results: [20, 40, 60].' },
]
function StreamViz({ compact }: { compact?: boolean }) {
  const src = [1, 2, 3, 4, 5, 6]
  return (
    <Player steps={ST_STEPS} compact={compact}>
      {(s) => (
        <div className="flex h-full flex-col justify-center gap-4">
          {[
            { label: 'source', vals: src, show: true },
            { label: '.filter(even)', vals: src.filter((n) => n % 2 === 0), show: s >= 1 },
            { label: '.map(×10)', vals: src.filter((n) => n % 2 === 0).map((n) => n * 10), show: s >= 2 },
            { label: '.collect()', vals: [] as number[], show: s >= 3 },
          ].map((row, i) => (
            <div key={row.label} className="flex items-center gap-3">
              <div className={clsx('w-28 shrink-0 rounded-lg px-2 py-1 text-right font-mono text-xs', i === s ? 'bg-brand-500 text-white' : 'bg-white text-slate-500')}>{row.label}</div>
              <div className="flex min-h-[40px] flex-1 items-center gap-2 rounded-xl border border-dashed border-slate-300 px-2">
                {row.show && i < 3 && row.vals.map((v, j) => (
                  <motion.div key={`${row.label}-${v}`} initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: j * 0.12 }} className="flex h-8 w-10 items-center justify-center rounded-lg bg-white font-mono text-sm font-bold shadow">{v}</motion.div>
                ))}
                {row.show && i === 3 && <motion.div initial={{ scale: 0.7, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="rounded-lg bg-emerald-500 px-3 py-1 font-mono text-sm font-bold text-white">List [20, 40, 60]</motion.div>}
                {s === 1 && i === 0 && <span className="ml-auto text-xs text-rose-500">1, 3, 5 dropped</span>}
              </div>
            </div>
          ))}
        </div>
      )}
    </Player>
  )
}

/* ---------------------------------------------------------------- Threads */
const TH_STEPS: Step[] = [
  { title: 'Two threads, one shared counter', text: 'Thread-1 and Thread-2 both run count++ on the same object. count starts at 0.' },
  { title: 'Without synchronization: both read 0', text: 'count++ is really three steps: read, add 1, write. Both threads read 0 at the same time.' },
  { title: 'Both write 1 — an update is lost', text: 'Final value is 1 instead of 2. This is a race condition.' },
  { title: 'With synchronized: Thread-1 takes the lock', text: 'Only one thread can enter the synchronized block. Thread-2 is BLOCKED and waits.' },
  { title: 'Thread-1 releases; Thread-2 enters', text: 'Thread-2 now reads the latest value (1) and writes 2. Correct result!' },
]
function ThreadsViz({ compact }: { compact?: boolean }) {
  const lane = (name: string, color: string, status: string, op: string) => (
    <div className="flex items-center gap-3">
      <div className={clsx('w-24 shrink-0 rounded-lg px-2 py-1 text-center text-xs font-bold text-white', color)}>{name}</div>
      <div className="flex-1 rounded-xl bg-white px-3 py-2 font-mono text-xs shadow-sm">{op}</div>
      <span className={clsx('chip', status === 'RUNNING' ? 'bg-emerald-50 text-emerald-700' : status === 'BLOCKED' ? 'bg-rose-50 text-rose-700' : 'bg-slate-100 text-slate-600')}>{status}</span>
    </div>
  )
  const data = [
    { t1: ['RUNNABLE', 'start()'], t2: ['RUNNABLE', 'start()'], count: 0, lock: '' },
    { t1: ['RUNNING', 'read count → 0'], t2: ['RUNNING', 'read count → 0'], count: 0, lock: '' },
    { t1: ['RUNNING', 'write 0+1 → 1'], t2: ['RUNNING', 'write 0+1 → 1'], count: 1, lock: '' },
    { t1: ['RUNNING', 'synchronized: read 0, write 1'], t2: ['BLOCKED', 'waiting for lock…'], count: 1, lock: 'Thread-1' },
    { t1: ['TERMINATED', 'released lock'], t2: ['RUNNING', 'synchronized: read 1, write 2'], count: 2, lock: 'Thread-2' },
  ]
  return (
    <Player steps={TH_STEPS} compact={compact}>
      {(s) => {
        const d = data[s]
        return (
          <div className="flex h-full flex-col justify-center gap-4">
            {lane('Thread-1', 'bg-sky-500', d.t1[0], d.t1[1])}
            {lane('Thread-2', 'bg-violet-500', d.t2[0], d.t2[1])}
            <div className="mt-2 flex items-center justify-center gap-6">
              <motion.div key={d.count} initial={{ scale: 1.3 }} animate={{ scale: 1 }} className={clsx('rounded-2xl px-6 py-3 text-center shadow', s === 2 ? 'bg-rose-500 text-white' : 'bg-white')}>
                <div className="text-xs opacity-70">shared count</div>
                <div className="font-mono text-2xl font-extrabold">{d.count}</div>
              </motion.div>
              <div className="rounded-2xl bg-white px-4 py-3 text-center text-xs shadow">
                <div className="opacity-60">🔒 lock owner</div>
                <div className="font-bold">{d.lock || 'none'}</div>
              </div>
            </div>
          </div>
        )
      }}
    </Player>
  )
}

/* ---------------------------------------------------------------- Spring Boot */
const SB_STEPS: Step[] = [
  { title: 'Client sends a request', text: 'GET /api/employees/5 from a browser, Postman or frontend app.' },
  { title: 'DispatcherServlet & Controller', text: 'Embedded Tomcat passes it through filters (security) to DispatcherServlet, which routes it to EmployeeController.getById(5).' },
  { title: 'Service layer', text: 'EmployeeService holds business logic and transactions (@Transactional).' },
  { title: 'Repository layer', text: 'EmployeeRepository (Spring Data JPA) calls findById(5). Hibernate generates SQL.' },
  { title: 'Database', text: 'SELECT * FROM employee WHERE id = 5 runs on PostgreSQL/MySQL.' },
  { title: 'Response travels back', text: 'Entity → DTO → JSON (Jackson). Client receives 200 OK with {"id":5,"name":"Ravi"}. If not found, @RestControllerAdvice returns 404.' },
]
function SpringBootFlow({ compact }: { compact?: boolean }) {
  const layers = ['Client', 'Controller', 'Service', 'Repository', 'Database']
  return (
    <Player steps={SB_STEPS} compact={compact}>
      {(s) => (
        <div className="flex h-full flex-col items-center justify-center gap-5">
          <div className="flex flex-wrap items-center justify-center gap-y-3">
            {layers.map((l, i) => (
              <div key={l} className="flex items-center">
                <Node active={s === 5 ? true : i === s} done={i < s}>{l}<div className="text-[10px] font-normal opacity-80">{['Postman / React', '@RestController', '@Service', 'JpaRepository', 'PostgreSQL'][i]}</div></Node>
                {i < layers.length - 1 && <Arrow active={i < s && s < 5} />}
              </div>
            ))}
          </div>
          <AnimatePresence mode="wait">
            <motion.div key={s} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="rounded-lg bg-[#0f111a] px-4 py-2 font-mono text-xs text-slate-200">
              {['GET /api/employees/5', 'controller.getById(5)', 'service.findById(5)', 'repository.findById(5)', 'SELECT * FROM employee WHERE id = 5', '200 OK  {"id":5,"name":"Ravi","dept":"IT"}'][s]}
            </motion.div>
          </AnimatePresence>
          {s === 5 && <div className="text-xs text-emerald-600">◀── response flows back: DB → Repository → Service → Controller → Client</div>}
        </div>
      )}
    </Player>
  )
}

/* ---------------------------------------------------------------- Constructor */
const CO_STEPS: Step[] = [
  { title: 'Student s1 = new Student(101, "Asha");', text: 'The JVM sees "new". It will create an object of Student.' },
  { title: 'Memory allocated on the Heap', text: 'Fields get default values: rollNo = 0, name = null.' },
  { title: 'super() runs first', text: 'The Object class constructor runs before Student\'s body (constructor chaining to the parent).' },
  { title: 'Constructor body runs', text: 'this.rollNo = 101; this.name = "Asha"; — the fields get real values.' },
  { title: 'Reference returned to the Stack', text: 'The address of the object is stored in variable s1 on main()\'s stack frame. The object is ready!' },
]
function ConstructorViz({ compact }: { compact?: boolean }) {
  return (
    <Player steps={CO_STEPS} compact={compact}>
      {(s) => (
        <div className="grid h-full grid-cols-2 gap-6">
          <div>
            <div className="mb-2 text-xs font-bold uppercase text-slate-500">Stack (main)</div>
            <div className="rounded-xl border-2 border-slate-200 bg-white p-4 font-mono text-sm">
              s1 = {s >= 4 ? <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="font-bold text-brand-600">@7a81 ──▶</motion.span> : <span className="text-slate-400">?</span>}
            </div>
          </div>
          <div>
            <div className="mb-2 text-xs font-bold uppercase text-slate-500">Heap</div>
            <AnimatePresence>
              {s >= 1 && (
                <motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} className={clsx('rounded-xl border-2 p-4 font-mono text-sm', s === 4 ? 'border-emerald-400 bg-emerald-50' : 'border-brand-300 bg-white')}>
                  <div className="mb-1 text-xs text-slate-500">Student @7a81</div>
                  <div>rollNo = <b className={s >= 3 ? 'text-emerald-600' : 'text-slate-400'}>{s >= 3 ? 101 : 0}</b></div>
                  <div>name = <b className={s >= 3 ? 'text-emerald-600' : 'text-slate-400'}>{s >= 3 ? '"Asha"' : 'null'}</b></div>
                  {s === 2 && <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-2 rounded bg-violet-50 px-2 py-1 text-xs text-violet-700">Object() constructor running…</motion.div>}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      )}
    </Player>
  )
}

/* ---------------------------------------------------------------- Inheritance */
const IN_STEPS: Step[] = [
  { title: 'Parent class Animal', text: 'Animal has a field name and methods eat() and sleep().' },
  { title: 'class Dog extends Animal', text: 'The extends keyword creates an IS-A relationship: a Dog IS-A Animal.' },
  { title: 'Dog receives parent members', text: 'Dog automatically gets name, eat() and sleep() — no need to rewrite them (code reuse).' },
  { title: 'Dog adds its own behaviour', text: 'Dog adds bark(). The parent does not get bark().' },
  { title: 'Dog overrides sound()', text: 'Animal.sound() prints "..."; Dog.sound() prints "Woof". At runtime, Animal a = new Dog(); a.sound() → "Woof" (runtime polymorphism).' },
]
function InheritanceViz({ compact }: { compact?: boolean }) {
  const parent = ['name', 'eat()', 'sleep()', 'sound() → "..."']
  return (
    <Player steps={IN_STEPS} compact={compact}>
      {(s) => (
        <div className="flex h-full flex-col items-center gap-3">
          <Node active={s === 0}><div>Animal</div><div className="mt-1 space-y-0.5 text-left font-mono text-[11px] font-normal">{parent.map((p) => <div key={p}>{p}</div>)}</div></Node>
          {s >= 1 && <div className="flex flex-col items-center text-xs text-slate-500"><Arrow vertical active /> <span>extends (IS-A)</span></div>}
          {s >= 1 && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
              <Node active={s >= 1}>
                <div>Dog</div>
                <div className="mt-1 space-y-0.5 text-left font-mono text-[11px] font-normal">
                  {s >= 2 && parent.slice(0, 3).map((p, i) => <motion.div key={p} initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.15 }} className="opacity-80">{p} <span className="opacity-60">(inherited)</span></motion.div>)}
                  {s >= 3 && <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-yellow-200">bark() (new)</motion.div>}
                  {s >= 4 && <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-yellow-200">sound() → "Woof" (@Override)</motion.div>}
                </div>
              </Node>
            </motion.div>
          )}
        </div>
      )}
    </Player>
  )
}

/* ---------------------------------------------------------------- Garbage collection */
const GC_STEPS: Step[] = [
  { title: 'Objects referenced from the stack', text: 'Variables a, b, c on the stack point to objects A, B, C on the heap. B also points to D.' },
  { title: 'b = null;', text: 'The reference from the stack to B is removed. B and D can no longer be reached from any GC root.' },
  { title: 'Mark phase', text: 'The GC starts from GC roots (stack variables, static fields) and marks every reachable object: A and C.' },
  { title: 'Sweep phase', text: 'Unmarked objects B and D are removed and their memory is reclaimed.' },
  { title: 'Compact', text: 'Surviving objects are moved together to avoid fragmentation. (Modern GCs like G1 do this region by region.)' },
]
function GcViz({ compact }: { compact?: boolean }) {
  return (
    <Player steps={GC_STEPS} compact={compact}>
      {(s) => {
        const objs = [
          { id: 'A', reach: true }, { id: 'B', reach: false }, { id: 'C', reach: true }, { id: 'D', reach: false },
        ]
        const visible = objs.filter((o) => s < 3 || o.reach)
        return (
          <div className="grid h-full grid-cols-[120px_1fr] gap-6">
            <div>
              <div className="mb-2 text-xs font-bold uppercase text-slate-500">Stack (roots)</div>
              {['a', 'b', 'c'].map((v) => (
                <div key={v} className="mb-2 rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono text-sm">{v} → {v === 'b' && s >= 1 ? <span className="text-rose-500">null</span> : v.toUpperCase()}</div>
              ))}
            </div>
            <div>
              <div className="mb-2 text-xs font-bold uppercase text-slate-500">Heap</div>
              <motion.div layout className="flex flex-wrap gap-3">
                <AnimatePresence>
                  {visible.map((o) => (
                    <motion.div layout key={o.id} exit={{ opacity: 0, scale: 0, rotate: 20 }} className={clsx('flex h-16 w-20 flex-col items-center justify-center rounded-xl border-2 font-bold',
                      s >= 2 && o.reach ? 'border-emerald-400 bg-emerald-50 text-emerald-700' : s >= 1 && !o.reach ? 'border-dashed border-rose-300 bg-rose-50 text-rose-400' : 'border-slate-200 bg-white')}>
                      {o.id}
                      <span className="text-[10px] font-normal">{o.id === 'B' ? '→ D' : s >= 2 && o.reach ? 'marked ✓' : s >= 1 && !o.reach ? 'unreachable' : ''}</span>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </motion.div>
              {s === 3 && <div className="mt-3 text-xs text-rose-600">B and D swept — memory freed</div>}
              {s === 4 && <div className="mt-3 text-xs text-emerald-600">Memory compacted: free space is now one continuous block</div>}
            </div>
          </div>
        )
      }}
    </Player>
  )
}

export const ANIMATIONS: Record<AnimationId, { title: string; description: string; topicSlug: string; Component: (p: { compact?: boolean }) => JSX.Element }> = {
  'jvm-flow': { title: 'How Java Runs (JVM)', description: '.java → javac → .class → ClassLoader → Verifier → Interpreter/JIT → output', topicSlug: 'm1-how-java-works-internally', Component: JvmFlow },
  constructor: { title: 'Object Creation & Constructor', description: 'What happens in Stack and Heap when you call new', topicSlug: 'm2-constructors', Component: ConstructorViz },
  inheritance: { title: 'Inheritance & Overriding', description: 'How a child class receives and overrides parent members', topicSlug: 'm2-inheritance', Component: InheritanceViz },
  arraylist: { title: 'ArrayList Internals', description: 'Adding, growing by 1.5× and removing with shifting', topicSlug: 'm4-internal-working-of-arraylist', Component: ArrayListViz },
  hashmap: { title: 'HashMap Internals', description: 'hashCode → bucket index → collision → retrieval → treeify/resize', topicSlug: 'm4-internal-working-of-hashmap', Component: HashMapViz },
  stream: { title: 'Stream Pipeline', description: 'Data flowing through filter → map → collect', topicSlug: 'm6-stream-api', Component: StreamViz },
  threads: { title: 'Threads & Race Condition', description: 'Two threads updating a shared counter, with and without synchronized', topicSlug: 'm7-race-conditions', Component: ThreadsViz },
  gc: { title: 'Garbage Collection', description: 'Mark, sweep and compact unreachable objects', topicSlug: 'm7-garbage-collection', Component: GcViz },
  'springboot-flow': { title: 'Spring Boot Request Flow', description: 'Client → Controller → Service → Repository → Database and back', topicSlug: 'm13-spring-boot-architecture', Component: SpringBootFlow },
}
