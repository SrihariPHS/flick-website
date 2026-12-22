import { useCallback, useEffect, useRef, useState, type ReactNode, type RefObject } from "react"
import { AnimatePresence, animate, motion, useMotionValue, useScroll, useSpring, useTransform } from "motion/react"
import { ArrowUp, Mic, Plus, X } from "lucide-react"
import { Asking, Ask, Bars, Beats, Done, Fold, Grip, Head, StopKey } from "./Pill"
import { Pointer, Rays } from "./Pointer"
import { drawings, follow, pathOf } from "@/drawings"
import { goTo, mine, page } from "@/page"
import { clamp, still, useWidth } from "@/platform"

/* Flick's pill, working on this page. It understands a handful of requests by itself: nothing you type leaves the browser. */

type State = { is: "rest" } | { is: "working" } | { is: "ask"; text: string; answer: (ok: boolean) => void } | { is: "done"; reply: string; asked: string }
const places: [RegExp, string, string][] = [
  [/install|download|get flick|get it|get the app/, "install", "Here you go. Pick your computer."],
  [/background|receipt|note/, "background", "This is Flick working behind you."],
  [/nook|notch/, "nook", "This is Flick in Nook’s notch."],
  [/call|talk|calendar|dinner/, "together", "Keep scrolling to see it happen."],
  [/question/, "questions", "Here are the questions."],
  [/\b(top|start)\b/, "top", "Back at the top."],
]

const ideas = ["Draw a sailboat", "Press Get Flick", "Copy the line", "Show me the questions", "Draw a castle"]

type Recogniser = { lang: string; interimResults: boolean; start(): void; stop(): void; onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }> }) => void; onend: () => void; onerror: (e: { error: string }) => void }
const Speech = (window as unknown as Record<string, new () => Recogniser>)
const Listener = Speech.SpeechRecognition ?? Speech.webkitSpeechRecognition

export function Companion({ slot }: { slot: RefObject<HTMLDivElement | null> }) {
  const phone = useWidth() < 760
  const [state, setState] = useState<State>({ is: "rest" })
  const [draft, setDraft] = useState("")
  const [hearing, setHearing] = useState(false)
  const [ink, setInk] = useState<{ x: number; y: number; size: number; strokes: string[] } | null>(null)
  const box = useRef<HTMLDivElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const ears = useRef<Recogniser | null>(null)
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const [out, setOut] = useState(false)
  const [hit, setHit] = useState(0)
  const job = useRef(0)
  const [folded, setFolded] = useState(false)
  const [shut, setShut] = useState(false)
  const [idea, setIdea] = useState(0)
  // The empty pill suggests things. Return asks for the one it is showing.
  useEffect(() => {
    if (still) return
    const next = setInterval(() => setIdea((i) => (i + 1) % ideas.length), 4200)
    return () => clearInterval(next)
  }, [])

  // It rests under the headline, and settles at the foot of the screen as you scroll.
  const { scrollY: top } = useScroll()
  const [rest, setRest] = useState({ x: 0, y: 0, w: innerWidth, h: innerHeight })
  const tall = useMotionValue(48)
  const way = useTransform(top, (v) => { const k = clamp(v / (innerHeight * 0.5)); return k * k * (3 - 2 * k) })
  const soft = useSpring(way, { stiffness: 70, damping: 24, mass: 1 })
  const from = still ? way : soft
  const boxX = useTransform(from, (k) => rest.x + ((rest.w - 408) / 2 - rest.x) * k)
  const boxY = useTransform(() => { const k = from.get(); return rest.y + (rest.h - 22 - tall.get() - rest.y) * k })
  useEffect(() => {
    if (phone) return
    const measure = () => {
      const s = slot.current!.getBoundingClientRect()
      const screen = slot.current!.closest("[data-screen]")!.getBoundingClientRect()
      setRest({ x: s.left, y: s.top - screen.top, w: document.documentElement.clientWidth, h: innerHeight })
      tall.set(box.current!.offsetHeight)
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(document.body)
    ro.observe(slot.current!)
    ro.observe(document.documentElement)
    ro.observe(box.current!)
    addEventListener("resize", measure)
    document.fonts?.ready.then(measure)
    return () => { ro.disconnect(); removeEventListener("resize", measure) }
  }, [phone, slot, tall])

  const run = useCallback(async (asked: string) => {
    const mineNow = ++job.current
    const live = () => job.current === mineNow
    const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, still ? Math.min(ms, 60) : ms))
    const move = async (tx: number, ty: number, s = 0.95) => {
      if (still) { x.set(tx); y.set(ty); return }
      // A little early on one side, so it travels in a curve, as a hand does.
      const a = animate(x, tx, { duration: s, ease: [0.5, 0, 0.1, 1] })
      const b = animate(y, ty, { duration: s, ease: [0.3, 0, 0.2, 1] })
      await Promise.all([a, b])
    }
    const click = async () => { setHit((n) => n + 1); await wait(230) }
    const come = () => {
      const r = box.current!.getBoundingClientRect()
      x.set(r.left + 26)
      y.set(r.top + r.height / 2)
      setOut(true)
    }
    const end = async (reply: string) => {
      if (!live()) return
      setState({ is: "done", reply, asked })
      await wait(900)
      if (live()) setOut(false)
    }
    const q = asked.toLowerCase()
    setDraft("")
    setInk(null)
    setFolded(false)
    setShut(false)
    setState({ is: "working" })
    input.current?.blur()
    await wait(420)
    if (!live()) return

    const wantsDrawing = /draw|sketch|paint/.test(q)
    const what = Object.keys(drawings).find((k) => q.includes(k)) ?? (/boat|ship/.test(q) ? "sailboat" : /face|smil/.test(q) ? "smile" : /home/.test(q) ? "house" : wantsDrawing ? "" : undefined)

    if (wantsDrawing && what === "") return end("On this page I know a sailboat, castle, house, star, heart and smile.")
    if (what) {
      const size = Math.min(380, innerWidth * 0.66, innerHeight * 0.34)
      // Under the pill on the first screen, clear of the headline; in the middle everywhere else.
      const first = !phone && scrollY < innerHeight * 0.3
      const at = { x: (innerWidth - size) / 2, y: first ? innerHeight - size - 28 : Math.max(118, innerHeight * 0.46 - size / 2) }
      const strokes = follow(drawings[what])
      const done: string[] = []
      setInk({ ...at, size, strokes: [] })
      come()
      await wait(650)
      for (const s of strokes) {
        await move(at.x + (s[0][0] * size) / 100, at.y + (s[0][1] * size) / 100, 0.4)
        if (!live()) return
        if (!still)
          // By the clock, 75 points a second, so it takes the same time on a slow computer.
          for (let i = 0, from = performance.now(); i < s.length - 1; ) {
            const now = await new Promise(requestAnimationFrame)
            if (!live()) return
            i = Math.min(s.length - 1, Math.max(i, Math.ceil(((now - from) / 1000) * 75)))
            x.set(at.x + (s[i][0] * size) / 100)
            y.set(at.y + (s[i][1] * size) / 100)
            setInk({ ...at, size, strokes: [...done, pathOf(s.slice(0, i + 1))] })
          }
        done.push(pathOf(s))
        setInk({ ...at, size, strokes: [...done] })
      }
      return end(`Drew a ${what}.`)
    }
    if (/click|press|button/.test(q)) {
      const b = [...document.querySelectorAll<HTMLElement>("[data-press]")].map((el) => el.getBoundingClientRect()).find((r) => r.width)
      come()
      if (b) await move(b.left + b.width / 2, b.top + b.height / 2, 1.1)
      if (!live()) return
      await click()
      goTo("install")
      await wait(1900)
      return end("Pressed Get Flick.")
    }
    if (/copy|line|command/.test(q)) {
      const ok = await new Promise<boolean>((answer) => setState({ is: "ask", text: `Copy the line for ${mine.name}?`, answer }))
      if (!live()) return
      if (!ok) return end("Left your clipboard alone.")
      const copied = navigator.clipboard?.writeText(mine.line).then(() => true, () => false)
      setState({ is: "working" })
      goTo("install")
      await wait(2300)
      if (!live()) return
      const b = document.querySelector("[data-copy]")?.getBoundingClientRect()
      come()
      if (b) await move(b.left + b.width / 2, b.top + b.height / 2)
      await click()
      return end((await copied) ? `Copied. Paste it into ${mine.app}.` : "Your browser wouldn’t let me. Press Copy instead.")
    }
    const place = places.find(([k]) => k.test(q))
    if (place) {
      goTo(place[1])
      await wait(1900)
      return end(place[2])
    }
    if (/scroll|down|next/.test(q)) {
      const top = scrollY + innerHeight * 0.9 * (/up/.test(q) ? -1 : 1)
      page.scrollTo?.(top, { duration: 1.6 })
      await wait(1500)
      return end("Scrolled.")
    }
    return end("On this page I can click, draw and show you around. Get the app for the rest.")
  }, [phone, x, y])

  useEffect(() => {
    page.ask = run
    // A drawing belongs to the screen it was made on.
    const gone = () => setInk((v) => v && null)
    let from = 0
    const onScroll = () => { if (Math.abs(scrollY - from) > 160) { from = scrollY; gone() } }
    addEventListener("scroll", onScroll, { passive: true })
    return () => { page.ask = undefined; removeEventListener("scroll", onScroll) }
  }, [run])

  const stop = () => {
    if (state.is === "ask") state.answer(false)
    job.current++
    setOut(false)
    setState({ is: "done", reply: "Stopped.", asked: "" })
  }
  const hear = () => {
    if (hearing) return ears.current?.stop()
    const r = new Listener()
    ears.current = r
    let said = ""
    r.lang = navigator.language
    r.interimResults = true
    r.onresult = (e) => {
      const last = e.results[e.results.length - 1]
      setDraft(last[0].transcript)
      if (last.isFinal) said = last[0].transcript
    }
    r.onerror = (e) => setState({ is: "done", reply: e.error === "not-allowed" ? "The microphone is off for this page." : "I didn’t catch that.", asked: "" })
    r.onend = () => { setHearing(false); if (said) run(said) }
    setState({ is: "rest" })
    setHearing(true)
    r.start()
  }

  // Where the page shows Flick's pill in use, this one makes way: the real thing only ever has one.
  const [away, setAway] = useState(false)
  useEffect(() => {
    const seen = new Set<Element>()
    const io = new IntersectionObserver((all) => {
      all.forEach((e) => (e.isIntersecting ? seen.add(e.target) : seen.delete(e.target)))
      setAway(seen.size > 0)
    }, { rootMargin: "-12% 0px -42% 0px" })
    document.querySelectorAll("[data-own-pill]").forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [])
  const tucked = away && state.is === "rest" && !draft && !hearing


  const said = state.is === "done" ? state : undefined
  const brief = said && said.reply.length <= 32 ? said : undefined
  const long = said && !brief ? said : undefined
  const busy = state.is === "working" || state.is === "ask"
  return (
    <>
      <motion.div ref={box} style={phone ? undefined : { x: boxX, y: boxY }} className="fixed left-3 right-3 z-40 max-md:bottom-[max(12px,env(safe-area-inset-bottom))] md:left-0 md:right-auto md:top-0 md:w-[408px]">
        <div inert={tucked} className={`transition-[transform,opacity] duration-500 ease-out ${tucked ? "opacity-0 max-md:translate-y-24 md:translate-y-24" : ""}`}>
        <div className="pill rise relative mx-auto max-w-full overflow-hidden transition-[width] duration-700 ease-out" style={{ animationDelay: "0.95s", ...(shut && !busy ? { width: 48 } : {}) }}>
          <Morph>
          <Grip />
          {busy && (
            <Head mark={state.is === "ask" ? <Asking /> : <Beats />} title={state.is === "ask" ? "Needs approval" : "Working…"}>
              <StopKey onClick={stop} />
            </Head>
          )}
          {state.is === "ask" && <Ask yes="Allow" onAnswer={state.answer}>{state.text}</Ask>}
          {long && (
            <>
              <Head mark={<Done />} title="Done" note={long.asked}><Fold folded={folded} onClick={() => setFolded(!folded)} /></Head>
              {!folded && <p className="px-4 pb-3.5 pt-0.5 text-[15px] leading-[1.42]">{long.reply}</p>}
              <i className="mx-3.5 block h-px bg-ink/10" />
            </>
          )}
          {!busy && (
            <form className="flex h-12 items-center gap-1 px-2" onSubmit={(e) => { e.preventDefault(); const ask = draft.trim() || (state.is === "rest" ? ideas[idea] : ""); if (ask) run(ask) }}>
              {hearing ? <span className="grid size-8 place-items-center"><Bars on /></span> : shut ? (
                <button type="button" className="key" onClick={() => { setShut(false); setTimeout(() => input.current?.focus(), 60) }} aria-label="Open Flick"><img src="/flick.png" alt="" className="size-7 max-w-none" /></button>
              ) : (
                <button type="button" className="key" onClick={() => { setDraft(ideas[idea]); input.current?.focus() }} aria-label="Suggest something to ask">{brief ? <Done /> : <Plus size={18} strokeWidth={2.4} />}</button>
              )}
              {!shut && <>
              <span className="relative h-full min-w-0 flex-1">
                <input ref={input} value={draft} onChange={(e) => setDraft(e.target.value)} onFocus={() => brief && setState({ is: "rest" })} aria-label="Ask Flick to do something on this page" enterKeyHint="send"
                  placeholder={hearing ? "Listening…" : brief ? "" : long ? "Ask a follow-up…" : ""}
                  className="size-full bg-transparent px-1 text-[16px] placeholder:text-ink/60 md:text-[15px]" />
                {state.is === "rest" && !draft && !hearing && <span key={idea} aria-hidden className="rise pointer-events-none absolute inset-0 flex items-center truncate px-1 text-[15px] text-ink/65" style={{ animationDuration: "0.9s" }}>Try “{ideas[idea]}”</span>}
                {brief && !draft && <span className="rise pointer-events-none absolute inset-0 flex items-center truncate px-1 text-[15px] font-medium" style={{ animationDuration: "0.5s" }}>{brief.reply}</span>}
              </span>
              {draft.trim() && !hearing ? (
                <button className="key tint" aria-label="Send"><ArrowUp size={17} strokeWidth={2.6} /></button>
              ) : Listener ? (
                <button type="button" className={`key ${hearing ? "bg-ink/10" : ""}`} onClick={hear} aria-label={hearing ? "Stop listening" : "Say it instead"} title="Your browser turns your voice into words for this"><Mic size={16} fill="currentColor" strokeWidth={2} /></button>
              ) : null}
              <button type="button" className="key" aria-label="Close" onClick={() => { ears.current?.stop(); if (state.is === "done" || draft) { setDraft(""); setState({ is: "rest" }) } else setShut(true) }}><X size={16} strokeWidth={2.6} /></button>
              </>}
            </form>
          )}
          </Morph>
        </div>
        </div>
        <span aria-live="polite" className="sr-only">{state.is === "done" ? state.reply : state.is === "ask" ? state.text : ""}</span>
      </motion.div>

      <AnimatePresence>
        {ink && (
          <motion.div key="paper" aria-hidden className="over pointer-events-none fixed z-30 rounded-[18px]" style={{ left: ink.x - 28, top: ink.y - 28, width: ink.size + 56, height: ink.size + 56, padding: 28 }}
            initial={still ? { opacity: 0 } : { opacity: 0, y: 40, scale: 0.95, rotate: -2.5 }} animate={{ opacity: 1, y: 0, scale: 1, rotate: 0 }} exit={still ? { opacity: 0 } : { opacity: 0, y: -24, scale: 0.97 }} transition={{ type: "spring", stiffness: 70, damping: 20 }}>
            <svg className="size-full overflow-visible" viewBox="0 0 100 100" fill="none" stroke="#0b6bf2" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round">
              {ink.strokes.map((d, i) => <path key={i} d={d} />)}
            </svg>
          </motion.div>
        )}
      </AnimatePresence>
      <AnimatePresence>
        {out && (
          <motion.div aria-hidden className="pointer-events-none fixed left-0 top-0 z-50" style={{ x, y }} initial={{ opacity: 0, scale: 0.4 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.6 }} transition={{ duration: 0.22 }}>
            <Burst n={hit} />
            <Pointer size={27} />
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}

function Burst({ n }: { n: number }) {
  const [k, setK] = useState(1)
  useEffect(() => {
    if (!n || still) return
    const c = animate(0, 1, { duration: 0.5, ease: "easeOut", onUpdate: setK })
    return () => c.stop()
  }, [n])
  return <Rays k={k} size={30} />
}

/** Glides to the height of whatever is inside it. */
function Morph({ children }: { children: ReactNode }) {
  const inner = useRef<HTMLDivElement>(null)
  const [height, setHeight] = useState(48)
  useEffect(() => {
    const ro = new ResizeObserver(() => setHeight(inner.current!.offsetHeight))
    ro.observe(inner.current!)
    return () => ro.disconnect()
  }, [])
  return <motion.div initial={false} animate={{ height }} transition={still ? { duration: 0 } : { type: "spring", stiffness: 130, damping: 22, mass: 0.9 }}><div ref={inner}>{children}</div></motion.div>
}
