export function normalizeAnswer(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\b(the|a|an)\b/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

export function answersMatch(guess: string, answer: string, aliases: string[] = []): boolean {
  const g = normalizeAnswer(guess)
  if (!g) return false
  const targets = [answer, ...aliases].map(normalizeAnswer).filter(Boolean)
  return targets.some((t) => g === t || (g.length >= 4 && (t.includes(g) || g.includes(t))))
}
