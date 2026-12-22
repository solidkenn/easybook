import { useCallback, useEffect, useRef, useState } from 'react'
import { Confetti } from '../components/Confetti.tsx'
import { Shell } from '../components/Shell.tsx'
import { playFanfare, playTick } from '../lib/audio.ts'
import { easeOutCubic, uid, wrapTau } from '../lib/utils.ts'

type Entry = { id: string; label: string }

const COLORS = ['#ff3d8a', '#ffd166', '#5ce1e6', '#a78bfa', '#ff7a59', '#4ade80', '#60a5fa', '#f472b6']
const STORAGE_KEY = 'party-night-wheel'
const SAMPLE: Entry[] = [
  { id: 's1', label: 'Alex' },
  { id: 's2', label: 'Jordan' },
  { id: 's3', label: 'Sam' },
  { id: 's4', label: 'Riley' },
  { id: 's5', label: 'Casey' },
  { id: 's6', label: 'Morgan' },
]
const PRIZES: Entry[] = [
  { id: 'p1', label: 'Last cookie' },
  { id: 'p2', label: 'DJ next song' },
  { id: 'p3', label: 'Truth' },
  { id: 'p4', label: 'Dare' },
  { id: 'p5', label: 'Make a toast' },
  { id: 'p6', label: 'Skip a chore' },
]

function loadEntries(): Entry[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return SAMPLE
    const parsed = JSON.parse(raw) as Entry[]
    if (Array.isArray(parsed) && parsed.length) return parsed
  } catch {
    /* ignore */
  }
  return SAMPLE
}

function sliceOf(n: number): number {
  return (Math.PI * 2) / Math.max(n, 1)
}

function indexAtPointer(rotation: number, n: number): number {
  if (n <= 0) return 0
  const slice = sliceOf(n)
  return Math.floor(wrapTau(-rotation) / slice) % n
}

function landingRotation(winner: number, current: number, n: number): number {
  const slice = sliceOf(n)
  const landing = -(winner * slice + slice / 2)
  const min = current + Math.PI * 2 * 5
  const k = Math.ceil((min - landing) / (Math.PI * 2))
  return landing + k * Math.PI * 2
}

function drawWheel(
  canvas: HTMLCanvasElement,
  entries: Entry[],
  rotation: number,
): void {
  const dpr = Math.min(window.devicePixelRatio || 1, 2)
  const css = canvas.clientWidth
  if (!css) return
  canvas.width = css * dpr
  canvas.height = css * dpr
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  const size = css
  const cx = size / 2
  const cy = size / 2
  const r = size / 2 - 6
  ctx.clearRect(0, 0, size, size)
  ctx.save()
  ctx.translate(cx, cy)
  ctx.rotate(rotation)

  const n = Math.max(entries.length, 1)
  const slice = sliceOf(n)
  const labels = entries.length ? entries : [{ id: 'empty', label: 'Add names' }]

  labels.forEach((entry, i) => {
    const a0 = i * slice - Math.PI / 2
    ctx.beginPath()
    ctx.moveTo(0, 0)
    ctx.arc(0, 0, r, a0, a0 + slice)
    ctx.closePath()
    ctx.fillStyle = COLORS[i % COLORS.length] ?? '#ff3d8a'
    ctx.fill()
    ctx.strokeStyle = 'rgba(12, 6, 24, 0.45)'
    ctx.lineWidth = 2
    ctx.stroke()

    ctx.save()
    ctx.rotate(a0 + slice / 2)
    ctx.textAlign = 'right'
    ctx.textBaseline = 'middle'
    const fontSize = Math.min(18, Math.max(11, (slice * r) / 7.5))
    ctx.font = `700 ${fontSize}px Outfit, sans-serif`
    ctx.fillStyle = '#0c0618'
    const text = entry.label.length > 18 ? `${entry.label.slice(0, 17)}…` : entry.label
    ctx.fillText(text, r - 14, 0)
    ctx.restore()
  })

  ctx.beginPath()
  ctx.arc(0, 0, Math.max(18, r * 0.12), 0, Math.PI * 2)
  ctx.fillStyle = '#fff6e8'
  ctx.fill()
  ctx.strokeStyle = '#0c0618'
  ctx.lineWidth = 3
  ctx.stroke()
  ctx.restore()
}

export default function Wheel() {
  const [entries, setEntries] = useState<Entry[]>(loadEntries)
  const [draft, setDraft] = useState('')
  const [editingId, setEditingId] = useState<string | null>(null)
  const [rotation, setRotation] = useState(0)
  const [spinning, setSpinning] = useState(false)
  const [winner, setWinner] = useState<Entry | null>(null)
  const [burst, setBurst] = useState(0)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const rotationRef = useRef(0)
  const tickIndexRef = useRef(0)
  const rafRef = useRef(0)

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(entries))
  }, [entries])

  const paint = useCallback(() => {
    const canvas = canvasRef.current
    if (canvas) drawWheel(canvas, entries, rotationRef.current)
  }, [entries])

  useEffect(() => {
    paint()
  }, [paint, rotation, entries])

  useEffect(() => {
    const onResize = () => paint()
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [paint])

  useEffect(() => {
    return () => cancelAnimationFrame(rafRef.current)
  }, [])

  const addEntries = (raw: string) => {
    const parts = raw
      .split(/[,|\n]/)
      .map((s) => s.trim())
      .filter(Boolean)
    if (!parts.length) return
    setEntries((prev) => [...prev, ...parts.map((label) => ({ id: uid(), label }))])
    setDraft('')
  }

  const spin = () => {
    if (spinning || entries.length < 2) return
    const n = entries.length
    const winnerIndex = Math.floor(Math.random() * n)
    const from = rotationRef.current
    const to = landingRotation(winnerIndex, from, n)
    const duration = 4200
    const started = performance.now()
    setSpinning(true)
    setWinner(null)
    tickIndexRef.current = indexAtPointer(from, n)
    void playTick()

    const step = (now: number) => {
      const t = Math.min(1, (now - started) / duration)
      const value = from + (to - from) * easeOutCubic(t)
      rotationRef.current = value
      setRotation(value)
      const idx = indexAtPointer(value, n)
      if (idx !== tickIndexRef.current) {
        tickIndexRef.current = idx
        playTick()
      }
      if (t < 1) {
        rafRef.current = requestAnimationFrame(step)
      } else {
        rotationRef.current = to
        setRotation(to)
        setSpinning(false)
        const landed = entries[winnerIndex]
        if (landed) {
          setWinner(landed)
          setBurst((b) => b + 1)
          playFanfare()
        }
      }
    }
    rafRef.current = requestAnimationFrame(step)
  }

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null
      const typing = target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')
      if (event.code === 'Space' && !typing) {
        event.preventDefault()
        spin()
      }
      if (event.key === 'Escape') setWinner(null)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
    // spin closes over latest entries
  })

  const removeWinner = () => {
    if (!winner) return
    setEntries((prev) => prev.filter((e) => e.id !== winner.id))
    setWinner(null)
  }

  return (
    <Shell title="Spin the Wheel" kicker="Raffles">
      {burst > 0 && <Confetti burstKey={burst} />}
      <div className="wheel-layout">
        <div className="wheel-stage">
          <div className="pointer" aria-hidden />
          <canvas ref={canvasRef} className="wheel-canvas" role="img" aria-label="Prize wheel" />
          <button className="btn btn-primary spin-btn" onClick={spin} disabled={spinning || entries.length < 2}>
            {spinning ? 'Spinning…' : 'Spin'}
          </button>
          {entries.length < 2 && <p className="hint">Add at least two names or prizes.</p>}
        </div>

        <section className="panel" aria-label="Wheel entries">
          <form
            className="add-row"
            onSubmit={(e) => {
              e.preventDefault()
              addEntries(draft)
            }}
          >
            <label className="sr-only" htmlFor="entry-input">
              Add a name or prize
            </label>
            <input
              id="entry-input"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Name or prize — commas for many"
              autoComplete="off"
            />
            <button className="btn btn-gold" type="submit">
              Add
            </button>
          </form>
          <div className="chip-row">
            <button className="btn btn-ghost btn-sm" type="button" onClick={() => setEntries(SAMPLE)}>
              Sample guests
            </button>
            <button className="btn btn-ghost btn-sm" type="button" onClick={() => setEntries(PRIZES)}>
              Prize ideas
            </button>
            <button className="btn btn-ghost btn-sm" type="button" onClick={() => setEntries([])}>
              Clear
            </button>
          </div>
          <ul className="entry-list">
            {entries.map((entry) => (
              <li key={entry.id} className="entry-item">
                {editingId === entry.id ? (
                  <input
                    autoFocus
                    value={entry.label}
                    aria-label={`Edit ${entry.label}`}
                    onChange={(e) =>
                      setEntries((prev) =>
                        prev.map((item) => (item.id === entry.id ? { ...item, label: e.target.value } : item)),
                      )
                    }
                    onBlur={() => setEditingId(null)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === 'Escape') setEditingId(null)
                    }}
                  />
                ) : (
                  <button className="entry-label" type="button" onClick={() => setEditingId(entry.id)}>
                    {entry.label || 'Untitled'}
                  </button>
                )}
                <button
                  className="icon-btn"
                  type="button"
                  aria-label={`Remove ${entry.label}`}
                  onClick={() => setEntries((prev) => prev.filter((item) => item.id !== entry.id))}
                >
                  ×
                </button>
              </li>
            ))}
          </ul>
          <p className="hint">Tap a name to edit. Spacebar spins. Entries save on this device.</p>
        </section>
      </div>

      {winner && !spinning && (
        <div className="overlay" role="dialog" aria-modal="true" aria-labelledby="winner-title">
          <div className="modal">
            <p className="kicker">Winner</p>
            <h2 id="winner-title">{winner.label}</h2>
            <p className="lede">Landed dead-center. Keep them in for another round, or pull them off the wheel.</p>
            <div className="modal-actions">
              <button className="btn btn-primary" type="button" onClick={removeWinner} disabled={entries.length < 2}>
                Remove winner &amp; stay
              </button>
              <button className="btn btn-ghost" type="button" onClick={spin}>
                Keep &amp; spin again
              </button>
            </div>
          </div>
        </div>
      )}
    </Shell>
  )
}
