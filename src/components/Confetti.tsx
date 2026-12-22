import { useMemo } from 'react'

const COLORS = ['#ff3d8a', '#ffd166', '#5ce1e6', '#a78bfa', '#4ade80', '#ff7a59']

export function Confetti({ burstKey }: { burstKey: number }) {
  const pieces = useMemo(() => {
    return Array.from({ length: 42 }, (_, i) => ({
      id: `${burstKey}-${i}`,
      left: 8 + Math.random() * 84,
      delay: Math.random() * 0.25,
      duration: 0.9 + Math.random() * 0.7,
      color: COLORS[i % COLORS.length],
      rot: Math.random() * 360,
      size: 6 + Math.random() * 8,
      x: (Math.random() - 0.5) * 120,
    }))
  }, [burstKey])

  if (!burstKey) return null

  return (
    <div className="confetti" aria-hidden>
      {pieces.map((p) => (
        <span
          key={p.id}
          className="confetti-piece"
          style={{
            left: `${p.left}%`,
            width: p.size,
            height: p.size * 0.55,
            background: p.color,
            animationDelay: `${p.delay}s`,
            animationDuration: `${p.duration}s`,
            ['--dx' as string]: `${p.x}px`,
            ['--rot' as string]: `${p.rot}deg`,
          }}
        />
      ))}
    </div>
  )
}
