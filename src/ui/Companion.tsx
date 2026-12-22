import { useCallback, useEffect, useRef, useState, type RefObject } from "react"
import { AnimatePresence, animate, motion, useMotionValue, useScroll, useSpring, useTransform } from "motion/react"
import { ArrowUp, Mic, X } from "lucide-react"
import { Asking, Ask, Bars, Beats, Done, Grip, Head, StopKey } from "./Pill"
import { Pointer, Rays } from "./Pointer"
import { drawings, follow, pathOf } from "@/drawings"
import { goTo, mine, page, setTone } from "@/page"
import { clamp, still, useWidth } from "@/platform"
import type { Tone } from "@/field"

/* Flick's pill, working on this page. It understands a handful of requests by itself: nothing you type leaves the browser. */

type State = { is: "rest" } | { is: "working" } | { is: "ask"; text: string; answer: (ok: boolean) => void } | { is: "done"; reply: string; asked: string }
const places: [RegExp, string, string][] = [
  [/install|download|get flick|get it/, "install", "Here you go. Pick your computer."],
  [/background|receipt|note/, "background", "This is Flick working behind you."],
  [/nook|notch/, "nook", "This is Flick in Nook’s notch."],
  [/call|talk|calendar/, "call", "Keep scrolling to play the call."],
  [/question/, "questions", "Here are the questions."],
  [/\b(top|start)\b/, "top", "Back at the top."],
  [/bottom|\bend\b/, "end", "That’s the end of the page."],
]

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

  // It rests under the headline, and goes to the top of the screen, where the app lives, as you scroll.
  const { scrollY: top } = useScroll()
  const [rest, setRest] = useState({ x: 0, y: 0, w: innerWidth })
  const way = useTransform(top, (v) => { const k = clamp(v / (innerHeight * 0.5)); return k * k * (3 - 2 * k) })
  const soft = useSpring(way, { stiffness: 70, damping: 24, mass: 1 })
  const from = still ? way : soft
  const boxX = useTransform(from, (k) => rest.x + ((rest.w - 408) / 2 - rest.x) * k)
  const boxY = useTransform(from, (k) => rest.y + (14 - rest.y) * k)
  useEffect(() => {
    if (phone) return
    const measure = () => {
      const s = slot.current!.getBoundingClientRect()
      const screen = slot.current!.closest("[data-screen]")!.getBoundingClientRect()
      setRest({ x: s.left, y: s.top - screen.top, w: document.documentElement.clientWidth })
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(document.body)
    ro.observe(slot.current!)
    document.fonts?.ready.then(measure)
    return () => ro.disconnect()
  }, [phone, slot])

  const run = useCallback(async (asked: string) => {
    const mineNow = ++job.current
    const live = () => job.current === mineNow
    const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, still ? Math.min(ms, 60) : ms))
    const move = async (tx: number, ty: number, s = 0.62) => {
      if (still) { x.set(tx); y.set(ty); return }
      // A little early on one side, so it travels in a curve, as a hand does.
      const a = animate(x, tx, { duration: s, ease: [0.5, 0, 0.1, 1] })
      const b = animate(y, ty, { duration: s, ease: [0.3, 0, 0.2, 1] })
      await Promise.all([a, b])
    }
    const click = async () => { page.field?.press(); setHit((n) => n + 1); await wait(230) }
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
    setState({ is: "working" })
    input.current?.blur()
    await wait(420)
    if (!live()) return

    const tone = (["red", "green", "blue"] as Tone[]).find((c) => q.includes(c)) ?? (/night|dark/.test(q) ? "night" : /\bday|light\b/.test(q) ? "blue" : undefined)
    const wantsDrawing = /draw|sketch|paint/.test(q)
    const what = Object.keys(drawings).find((k) => q.includes(k)) ?? (/boat|ship/.test(q) ? "sailboat" : /face|smil/.test(q) ? "smile" : /home/.test(q) ? "house" : wantsDrawing ? "" : undefined)

    if (wantsDrawing && what === "") return end("On this page I know a sailboat, castle, house, star, heart and smile.")
    if (what && (wantsDrawing || !tone)) {
      const size = Math.min(380, innerWidth * 0.66, innerHeight * 0.5)
      const at = phone ? { x: (innerWidth - size) / 2, y: innerHeight * 0.16 } : { x: innerWidth * 0.71 - size / 2, y: (innerHeight - size) / 2 }
      const strokes = follow(drawings[what])
      const done: string[] = []
      come()
      for (const s of strokes) {
        await move(at.x + (s[0][0] * size) / 100, at.y + (s[0][1] * size) / 100, 0.24)
        if (!live()) return
        if (!still)
          for (let i = 2; i < s.length; i += 2) {
            await new Promise(requestAnimationFrame)
            if (!live()) return
            x.set(at.x + (s[i][0] * size) / 100)
            y.set(at.y + (s[i][1] * size) / 100)
            setInk({ ...at, size, strokes: [...done, pathOf(s.slice(0, i + 1))] })
          }
        done.push(pathOf(s))
        setInk({ ...at, size, strokes: [...done] })
      }
      return end(`Drew a ${what}.`)
    }
    if (tone) {
      come()
      const dot = document.querySelector<HTMLElement>(`[data-dot="${tone}"]`)?.getBoundingClientRect()
      if (dot?.width) await move(dot.left + dot.width / 2, dot.top + dot.height / 2)
      else await move(innerWidth * 0.6, innerHeight * 0.4)
      if (!live()) return
      await click()
      setTone(tone)
      return end(tone === "night" ? "Made it night." : `Made the page ${tone}.`)
    }
    if (/copy|line|command/.test(q)) {
      const ok = await new Promise<boolean>((answer) => setState({ is: "ask", text: `Copy the ${mine.name} install line?`, answer }))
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
    return end("Here I can recolour the page, draw or show you around. The rest needs the app.")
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

  const busy = state.is === "working" || state.is === "ask"
  return (
    <>
      <motion.div ref={box} style={phone ? undefined : { x: boxX, y: boxY }} className="fixed left-3 right-3 z-40 max-md:bottom-[max(12px,env(safe-area-inset-bottom))] md:left-0 md:right-auto md:top-0 md:w-[408px]">
        <div inert={tucked} className={`transition-[transform,opacity] duration-500 ease-out ${tucked ? "opacity-0 max-md:translate-y-24 md:-translate-y-24" : ""}`}>
        <div className="pill rise relative overflow-hidden" style={{ animationDelay: "0.75s" }}>
          <Grip />
          {busy && (
            <Head mark={state.is === "ask" ? <Asking /> : <Beats />} title={state.is === "ask" ? "Needs approval" : "Working…"}>
              <StopKey onClick={stop} />
            </Head>
          )}
          {state.is === "ask" && <Ask yes="Allow" onAnswer={state.answer}>{state.text}</Ask>}
          {state.is === "done" && (
            <div className="border-b border-white/10 pb-3">
              <Head mark={<Done />} title="Done" note={state.asked}>
                <button type="button" className="key" aria-label="Hide reply" onClick={() => setState({ is: "rest" })}><X size={15} strokeWidth={2.6} /></button>
              </Head>
              <p className="px-4 text-[15px] leading-snug">{state.reply}</p>
            </div>
          )}
          {!busy && (
            <form className="flex h-12 items-center gap-1 px-2" onSubmit={(e) => { e.preventDefault(); if (draft.trim()) run(draft.trim()) }}>
              {hearing ? <Bars on /> : <span className="mx-1 size-5 shrink-0"><img src="/flick.png" alt="" className="size-full scale-125" /></span>}
              <input ref={input} value={draft} onChange={(e) => setDraft(e.target.value)} aria-label="Ask Flick to do something on this page" enterKeyHint="send"
                placeholder={hearing ? "Listening…" : state.is === "done" ? "Ask a follow-up…" : "Ask Flick…"}
                className="h-full min-w-0 flex-1 bg-transparent px-1.5 text-[16px] text-white placeholder:text-white/65 md:text-[15px]" />
              {draft.trim() && !hearing ? (
                <button className="key bg-send" aria-label="Send"><ArrowUp size={17} strokeWidth={2.6} /></button>
              ) : Listener ? (
                <button type="button" className={`key ${hearing ? "bg-white/15" : ""}`} onClick={hear} aria-label={hearing ? "Stop listening" : "Say it instead"} title="Your browser turns your voice into words for this"><Mic size={16} fill="currentColor" strokeWidth={2} /></button>
              ) : null}
            </form>
          )}
        </div>
        </div>
        <span aria-live="polite" className="sr-only">{state.is === "done" ? state.reply : state.is === "ask" ? state.text : ""}</span>
      </motion.div>

      {ink && (
        <svg aria-hidden className="pointer-events-none fixed z-30" style={{ left: ink.x, top: ink.y, width: ink.size, height: ink.size, overflow: "visible", filter: "drop-shadow(0 4px 10px rgb(3 19 47/.35))" }} viewBox="0 0 100 100" fill="none" stroke="#fff" strokeWidth={2.1} strokeLinecap="round" strokeLinejoin="round">
          {ink.strokes.map((d, i) => <path key={i} d={d} />)}
        </svg>
      )}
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
