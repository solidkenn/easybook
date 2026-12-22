export type MoviePuzzle = {
  id: string
  emoji: string
  answer: string
  aliases: string[]
  difficulty: 'easy' | 'medium'
}

export const MOVIE_PUZZLES: MoviePuzzle[] = [
  {
    id: 'lion-king',
    emoji: '🦁👑',
    answer: 'The Lion King',
    aliases: ['lion king'],
    difficulty: 'easy',
  },
  {
    id: 'jaws',
    emoji: '🦈🚤',
    answer: 'Jaws',
    aliases: [],
    difficulty: 'easy',
  },
  {
    id: 'frozen',
    emoji: '❄️👸⛄',
    answer: 'Frozen',
    aliases: [],
    difficulty: 'easy',
  },
  {
    id: 'finding-nemo',
    emoji: '🐠🔍',
    answer: 'Finding Nemo',
    aliases: ['nemo'],
    difficulty: 'easy',
  },
  {
    id: 'toy-story',
    emoji: '🤠🧸🚀',
    answer: 'Toy Story',
    aliases: [],
    difficulty: 'easy',
  },
  {
    id: 'ratatouille',
    emoji: '🐀👨‍🍳',
    answer: 'Ratatouille',
    aliases: ['rat a too ee'],
    difficulty: 'easy',
  },
  {
    id: 'up',
    emoji: '🏠🎈👴',
    answer: 'Up',
    aliases: [],
    difficulty: 'easy',
  },
  {
    id: 'ghostbusters',
    emoji: '👻🚫',
    answer: 'Ghostbusters',
    aliases: ['ghost busters'],
    difficulty: 'easy',
  },
  {
    id: 'kung-fu-panda',
    emoji: '🐼🥋',
    answer: 'Kung Fu Panda',
    aliases: ['kungfu panda'],
    difficulty: 'easy',
  },
  {
    id: 'titanic',
    emoji: '🚢🧊💔',
    answer: 'Titanic',
    aliases: [],
    difficulty: 'easy',
  },
  {
    id: 'spider-man',
    emoji: '🕷️🦸',
    answer: 'Spider-Man',
    aliases: ['spiderman', 'spider man'],
    difficulty: 'easy',
  },
  {
    id: 'beauty-beast',
    emoji: '🌹👸🐺',
    answer: 'Beauty and the Beast',
    aliases: ['beauty & the beast'],
    difficulty: 'easy',
  },
  {
    id: 'matrix',
    emoji: '🕶️💊🐰',
    answer: 'The Matrix',
    aliases: ['matrix'],
    difficulty: 'medium',
  },
  {
    id: 'lotr',
    emoji: '🧙💍🌋',
    answer: 'The Lord of the Rings',
    aliases: ['lord of the rings', 'lotr', 'fellowship of the ring'],
    difficulty: 'medium',
  },
  {
    id: 'inception',
    emoji: '💤🌀🏙️',
    answer: 'Inception',
    aliases: [],
    difficulty: 'medium',
  },
  {
    id: 'walle',
    emoji: '🤖🌱🚀',
    answer: 'WALL-E',
    aliases: ['walle', 'wall e'],
    difficulty: 'medium',
  },
  {
    id: 'martian',
    emoji: '🚀👨🔴',
    answer: 'The Martian',
    aliases: ['martian'],
    difficulty: 'medium',
  },
  {
    id: 'chocolate',
    emoji: '🍫🎫🏭',
    answer: 'Charlie and the Chocolate Factory',
    aliases: ['willy wonka', 'wonka', 'charlie chocolate factory'],
    difficulty: 'medium',
  },
  {
    id: 'dark-knight',
    emoji: '🦇🌃🃏',
    answer: 'The Dark Knight',
    aliases: ['dark knight', 'batman'],
    difficulty: 'medium',
  },
  {
    id: 'et',
    emoji: '👽🚲🌕',
    answer: 'E.T. the Extra-Terrestrial',
    aliases: ['et', 'e t', 'et the extra terrestrial', 'extra terrestrial'],
    difficulty: 'medium',
  },
]

export const ROUNDS_PER_GAME = 10
