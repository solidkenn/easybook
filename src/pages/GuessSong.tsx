import { useEffect, useMemo, useRef, useState } from 'react'
import { Confetti } from '../components/Confetti.tsx'
import { Shell } from '../components/Shell.tsx'
import { SONG_PUZZLES, SONG_ROUNDS, type SongPuzzle } from '../data/songs.ts'
import { playFanfare, playMelody, playTick, type MelodyHandle } from '../lib/audio.ts'
import { shuffle } from '../lib/utils.ts'

type RoundState = 'guessing' | 'revealed'

function pointsFor(song: SongPuzzle): number {
  return song.difficulty === 'medium' ? 2 : 1
}

function choicesFor(song: SongPuzzle, pool: SongPuzzle[]): string[] {
  const others = shuffle(pool.filter((p) => p.id !== song.id))
    .slice(0, 3)
    .map((p) => p.title)
  return shuffle([song.title, ...others])
}

export default function GuessSong() {
  const deck = useMemo(() => shuffle(SONG_PUZZLES).slice(0, SONG_ROUNDS), [])
  const [round, setRound] = useState(0)
  const [score, setScore] = useState(0)
  const [state, setState] = useState<RoundState>('guessing')
  const [correct, setCorrect] = useState(false)
  const [skipped, setSkipped] = useState(false)
  const [playing, setPlaying] = useState(false)
  const [activeNote, setActiveNote] = useState(-1)
  const [burst, setBurst] = useState(0)
  const [done, setDone] = useState(false)
  const handleRef = useRef<MelodyHandle | null>(null)
  const song = deck[round]
  const options = useMemo(() => (song ? choicesFor(song, SONG_PUZZLES) : []), [song])
  const maxScore = deck.reduce((sum, p) => sum + pointsFor(p), 0)

  const stopTune = () => {
    handleRef.current?.stop()
    handleRef.current = null
    setPlaying(false)
    setActiveNote(-1)
  }

  useEffect(() => () => stopTune(), [])

  const play = () => {
    if (!song) return
    stopTune()
    setPlaying(true)
    handleRef.current = playMelody(
      song.notes,
      song.bpm,
      (index) => setActiveNote(index),
      () => {
        setPlaying(false)
        setActiveNote(-1)
      },
    )
  }

  const lockIn = (title: string, didSkip = false) => {
    if (!song || state !== 'guessing') return
    stopTune()
    const ok = !didSkip && title === song.title
    setCorrect(ok)
    setSkipped(didSkip)
    setState('revealed')
    if (ok) {
      setScore((s) => s + pointsFor(song))
      setBurst((b) => b + 1)
      playFanfare()
    } else {
      playTick()
    }
  }

  const next = () => {
    stopTune()
    if (round + 1 >= deck.length) {
      setDone(true)
      return
    }
    setRound((r) => r + 1)
    setState('guessing')
    setCorrect(false)
    setSkipped(false)
  }

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return
      if (event.code === 'Space' && state === 'guessing') {
        event.preventDefault()
        play()
      }
      if (state === 'guessing' && event.key >= '1' && event.key <= '4') {
        const choice = options[Number(event.key) - 1]
        if (choice) lockIn(choice)
      }
      if (event.key === 'Enter' && state === 'revealed') next()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  if (!song) {
    return (
      <Shell title="Guess the Song" kicker="Hum along">
        <p className="hint">No tunes loaded.</p>
      </Shell>
    )
  }

  if (done) {
    const ratio = maxScore ? score / maxScore : 0
    const line =
      ratio === 1
        ? 'Perfect pitch. The living room is yours.'
        : ratio >= 0.7
          ? 'Strong ear. Encore?'
          : ratio >= 0.4
            ? 'You caught a few hooks.'
            : 'Warm up the humming and try again.'
    return (
      <Shell title="Guess the Song" kicker="Encore">
        <div className="results">
          <p className="kicker">Score</p>
          <h2>
            {score}
            <span className="muted"> / {maxScore}</span>
          </h2>
          <p className="lede">{line}</p>
          <button className="btn btn-primary" type="button" onClick={() => window.location.reload()}>
            Play again
          </button>
        </div>
      </Shell>
    )
  }

  return (
    <Shell title="Guess the Song" kicker={`Tune ${round + 1} of ${deck.length}`}>
      {burst > 0 && <Confetti burstKey={burst} />}
      <div className="quiz-layout">
        <div className="score-bar" aria-live="polite">
          <span>
            Score <strong>{score}</strong>
          </span>
          <span className={`pill pill-${song.difficulty}`}>{song.difficulty}</span>
          <span className="muted">Original synth · public domain</span>
        </div>
        <div className="progress" aria-hidden>
          <span style={{ width: `${((round + (state === 'revealed' ? 1 : 0)) / deck.length) * 100}%` }} />
        </div>

        <div className="song-stage">
          <div className="viz" aria-hidden>
            {Array.from({ length: 14 }, (_, i) => {
              const on = playing && activeNote >= 0 && i % 7 === activeNote % 7
              return <span key={i} className={on ? 'is-on' : undefined} style={{ animationDelay: `${i * 40}ms` }} />
            })}
          </div>
          {state === 'guessing' ? (
            <>
              <p className="lede">{song.hint}</p>
              <button className="btn btn-primary play-btn" type="button" onClick={play}>
                {playing ? 'Playing melody…' : 'Play melody'}
              </button>
              <p className="hint">Space plays. Keys 1–4 pick an answer. No lyrics — just a hummed tune.</p>
            </>
          ) : (
            <div className={`reveal ${correct ? 'is-yes' : 'is-no'}`}>
              <p className="kicker">{skipped ? 'Skipped' : correct ? 'That is the one' : 'Different tune'}</p>
              <h2>{song.title}</h2>
              <p className="lede">{song.credit}</p>
            </div>
          )}
        </div>

        {state === 'guessing' ? (
          <>
            <div className="choice-grid" role="group" aria-label="Song titles">
              {options.map((title, i) => (
                <button key={title} className="choice" type="button" onClick={() => lockIn(title)}>
                  <span className="choice-num">{i + 1}</span>
                  {title}
                </button>
              ))}
            </div>
            <button className="btn btn-ghost" type="button" onClick={() => lockIn('', true)}>
              Skip
            </button>
          </>
        ) : (
          <button className="btn btn-primary" type="button" onClick={next}>
            {round + 1 >= deck.length ? 'See score' : 'Next'}
          </button>
        )}
      </div>
    </Shell>
  )
}
