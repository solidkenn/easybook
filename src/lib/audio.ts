export type MelodyNote = {
  midi: number
  beats: number
}

let ctx: AudioContext | null = null

export function getAudio(): AudioContext {
  if (!ctx) {
    ctx = new AudioContext()
  }
  if (ctx.state === 'suspended') {
    void ctx.resume()
  }
  return ctx
}

function midiToHz(midi: number): number {
  return 440 * 2 ** ((midi - 69) / 12)
}

export function playTick(): void {
  const ac = getAudio()
  const osc = ac.createOscillator()
  const gain = ac.createGain()
  osc.type = 'square'
  osc.frequency.value = 920
  gain.gain.setValueAtTime(0.035, ac.currentTime)
  gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + 0.05)
  osc.connect(gain).connect(ac.destination)
  osc.start()
  osc.stop(ac.currentTime + 0.05)
}

export function playFanfare(): void {
  const ac = getAudio()
  const notes = [60, 64, 67, 72]
  notes.forEach((midi, i) => {
    const t = ac.currentTime + i * 0.09
    const osc = ac.createOscillator()
    const gain = ac.createGain()
    osc.type = 'triangle'
    osc.frequency.value = midiToHz(midi)
    gain.gain.setValueAtTime(0.0001, t)
    gain.gain.exponentialRampToValueAtTime(0.12, t + 0.02)
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.28)
    osc.connect(gain).connect(ac.destination)
    osc.start(t)
    osc.stop(t + 0.3)
  })
}

export type MelodyHandle = {
  stop: () => void
}

export function playMelody(
  notes: MelodyNote[],
  bpm: number,
  onNote?: (index: number, midi: number) => void,
  onDone?: () => void,
): MelodyHandle {
  const ac = getAudio()
  const beat = 60 / bpm
  const oscillators: OscillatorNode[] = []
  const timeouts: number[] = []
  let t = ac.currentTime + 0.04
  let elapsedMs = 40

  notes.forEach((note, i) => {
    const dur = Math.max(0.08, note.beats * beat)
    if (note.midi > 0) {
      const osc = ac.createOscillator()
      const gain = ac.createGain()
      osc.type = 'triangle'
      osc.frequency.value = midiToHz(note.midi)
      gain.gain.setValueAtTime(0.0001, t)
      gain.gain.exponentialRampToValueAtTime(0.16, t + 0.018)
      gain.gain.exponentialRampToValueAtTime(0.001, t + dur * 0.92)
      osc.connect(gain).connect(ac.destination)
      osc.start(t)
      osc.stop(t + dur)
      oscillators.push(osc)
    }
    const startMs = elapsedMs
    timeouts.push(
      window.setTimeout(() => {
        onNote?.(i, note.midi)
      }, startMs),
    )
    t += dur
    elapsedMs += dur * 1000
  })

  const doneId = window.setTimeout(() => {
    onDone?.()
  }, elapsedMs + 80)
  timeouts.push(doneId)

  return {
    stop() {
      timeouts.forEach((id) => window.clearTimeout(id))
      oscillators.forEach((osc) => {
        try {
          osc.stop()
        } catch {
          /* already stopped */
        }
      })
    },
  }
}
