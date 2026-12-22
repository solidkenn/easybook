import { useEffect, useMemo, useState } from 'react'
import { Confetti } from '../components/Confetti.tsx'
import { Shell } from '../components/Shell.tsx'
import { MOVIE_PUZZLES, ROUNDS_PER_GAME, type MoviePuzzle } from '../data/movies.ts'
import { playFanfare, playTick } from '../lib/audio.ts'
import { answersMatch } from '../lib/fuzzy.ts'
import { shuffle } from '../lib/utils.ts'

type RoundState = 'guessing' | 'revealed'

function pointsFor(puzzle: MoviePuzzle): number {
  return puzzle.difficulty === 'medium' ? 2 : 1
}

function choicesFor(puzzle: MoviePuzzle, pool: MoviePuzzle[]): string[] {
  const others = shuffle(pool.filter((p) => p.id !== puzzle.id))
    .slice(0, 3)
    .map((p) => p.answer)
  return shuffle([puzzle.answer, ...others])
}

export default function EmojiQuiz() {
  const deck = useMemo(() => shuffle(MOVIE_PUZZLES).slice(0, ROUNDS_PER_GAME), [])
  const [round, setRound] = useState(0)
  const [score, setScore] = useState(0)
  const [guess, setGuess] = useState('')
  const [state, setState] = useState<RoundState>('guessing')
  const [correct, setCorrect] = useState(false)
  const [skipped, setSkipped] = useState(false)
  const [burst, setBurst] = useState(0)
  const [done, setDone] = useState(false)
  const puzzle = deck[round]
  const options = useMemo(
    () => (puzzle ? choicesFor(puzzle, MOVIE_PUZZLES) : []),
    [puzzle],
  )
  const maxScore = deck.reduce((sum, p) => sum + pointsFor(p), 0)

  const lockIn = (value: string, didSkip = false) => {
    if (!puzzle || state !== 'guessing') return
    const ok = !didSkip && answersMatch(value, puzzle.answer, puzzle.aliases)
    setCorrect(ok)
    setSkipped(didSkip)
    setState('revealed')
    if (ok) {
      setScore((s) => s + pointsFor(puzzle))
      setBurst((b) => b + 1)
      playFanfare()
    } else {
      playTick()
    }
  }

  const next = () => {
    if (round + 1 >= deck.length) {
      setDone(true)
      return
    }
    setRound((r) => r + 1)
    setGuess('')
    setState('guessing')
    setCorrect(false)
    setSkipped(false)
  }

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Enter' && state === 'revealed') {
        event.preventDefault()
        next()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  if (!puzzle) {
    return (
      <Shell title="Movie Emoji Quiz" kicker="Guess it">
        <p className="hint">No puzzles loaded.</p>
      </Shell>
    )
  }

  if (done) {
    const ratio = maxScore ? score / maxScore : 0
    const line =
      ratio === 1
        ? 'Perfect screening. Popcorn is on the house.'
        : ratio >= 0.7
          ? 'Certified couch critic.'
          : ratio >= 0.4
            ? 'Solid night at the movies.'
            : 'Warm-up round. Hit play again.'
    return (
      <Shell title="Movie Emoji Quiz" kicker="Final reel">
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
    <Shell title="Movie Emoji Quiz" kicker={`Round ${round + 1} of ${deck.length}`}>
      {burst > 0 && <Confetti burstKey={burst} />}
      <div className="quiz-layout">
        <div className="score-bar" aria-live="polite">
          <span>
            Score <strong>{score}</strong>
          </span>
          <span className={`pill pill-${puzzle.difficulty}`}>{puzzle.difficulty}</span>
          <span>
            {puzzle.difficulty === 'medium' ? '+2' : '+1'} pts
          </span>
        </div>
        <div className="progress" aria-hidden>
          <span style={{ width: `${((round + (state === 'revealed' ? 1 : 0)) / deck.length) * 100}%` }} />
        </div>

        <div className="emoji-stage" aria-label="Emoji puzzle">
          <p className="emoji-puzzle">{puzzle.emoji}</p>
        </div>

        {state === 'guessing' ? (
          <>
            <form
              className="add-row"
              onSubmit={(e) => {
                e.preventDefault()
                lockIn(guess)
              }}
            >
              <label className="sr-only" htmlFor="movie-guess">
                Your guess
              </label>
              <input
                id="movie-guess"
                value={guess}
                onChange={(e) => setGuess(e.target.value)}
                placeholder="Type the movie title"
                autoComplete="off"
                autoCapitalize="words"
              />
              <button className="btn btn-primary" type="submit" disabled={!guess.trim()}>
                Guess
              </button>
            </form>
            <div className="choice-grid" role="group" aria-label="Multiple choice">
              {options.map((title) => (
                <button key={title} className="choice" type="button" onClick={() => lockIn(title)}>
                  {title}
                </button>
              ))}
            </div>
            <button className="btn btn-ghost" type="button" onClick={() => lockIn('', true)}>
              Skip
            </button>
          </>
        ) : (
          <div className={`reveal ${correct ? 'is-yes' : 'is-no'}`}>
            <p className="kicker">{skipped ? 'Skipped' : correct ? 'Nailed it' : 'Not quite'}</p>
            <h2>{puzzle.answer}</h2>
            <button className="btn btn-primary" type="button" onClick={next}>
              {round + 1 >= deck.length ? 'See score' : 'Next'}
            </button>
          </div>
        )}
      </div>
    </Shell>
  )
}
