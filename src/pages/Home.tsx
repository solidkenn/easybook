import { useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'

const GAMES = [
  {
    to: '/wheel',
    key: '1',
    emoji: '🎡',
    title: 'Spin the Wheel',
    tag: 'Raffles',
    blurb: 'Drop in names or prizes, give it a whirl, cheer the winner — then yank them off and spin again.',
    accent: 'magenta',
  },
  {
    to: '/emoji',
    key: '2',
    emoji: '🎬',
    title: 'Movie Emoji Quiz',
    tag: 'Guess it',
    blurb: 'Decode original emoji puzzles, shout the title, keep score. Easy and medium mixed in.',
    accent: 'gold',
  },
  {
    to: '/song',
    key: '3',
    emoji: '🎵',
    title: 'Guess the Song',
    tag: 'Hum along',
    blurb: 'Original synth of public-domain folk and classical tunes. No copyrighted lyrics or recordings.',
    accent: 'cyan',
  },
] as const

export default function Home() {
  const navigate = useNavigate()

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return
      const game = GAMES.find((g) => g.key === event.key)
      if (game) navigate(game.to)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [navigate])

  return (
    <div className="home">
      <header className="home-hero">
        <p className="kicker">Living-room games</p>
        <h1>Party Night</h1>
        <p className="lede">
          Three games. One room. Zero awkward silence. Built for thumbs, keyboards, and the couch in
          landscape.
        </p>
      </header>

      <section className="game-grid" aria-label="Choose a game">
        {GAMES.map((game) => (
          <Link key={game.to} to={game.to} className={`game-card accent-${game.accent}`}>
            <span className="game-card-emoji" aria-hidden>
              {game.emoji}
            </span>
            <span className="game-card-tag">{game.tag}</span>
            <h2>{game.title}</h2>
            <p>{game.blurb}</p>
            <span className="game-card-cta">
              Play <span aria-hidden>→</span>
            </span>
            <span className="game-card-hotkey">Press {game.key}</span>
          </Link>
        ))}
      </section>

      <p className="home-hint">Touch-friendly · keyboard shortcuts · portrait &amp; landscape</p>
    </div>
  )
}
