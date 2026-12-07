export type MoodId =
  | 'action'
  | 'story'
  | 'chill'
  | 'brain'
  | 'addictive'
  | 'horror'

export type SessionLength = 'short' | 'medium' | 'long'

export type SocialMode = 'solo' | 'coop' | 'competitive'

export type DifficultyLevel = 'easy' | 'balanced' | 'hardcore'

export type GenreCluster =
  | 'rpg'
  | 'shooter'
  | 'indie'
  | 'strategy'
  | 'platformer'
  | 'horror'
  | 'any'

export type GameSpecTier = 'light' | 'standard'

export type SpecTier = 'modest' | 'portable' | 'balanced' | 'high'

export interface QuizAnswers {
  mood: MoodId
  session: SessionLength
  social: SocialMode
  difficulty: DifficultyLevel
  genres: GenreCluster[]
  specs: SpecTier
}

export interface DraftQuizAnswers {
  mood: MoodId | null
  session: SessionLength | null
  social: SocialMode | null
  difficulty: DifficultyLevel | null
  genres: GenreCluster[]
  specs: SpecTier | null
}

export interface GameItem {
  id: string
  steamAppId: number
  title: string
  year: number
  developer: string
  moods: MoodId[]
  sessions: SessionLength[]
  social: SocialMode[]
  difficulty: DifficultyLevel
  genres: Exclude<GenreCluster, 'any'>[]
  specs: GameSpecTier
  sessionLabel: string
  tags: string[]
  synopsis: string
  accentColor: string
  freeToPlay?: boolean
}

export type FitTier = 'exact' | 'close' | 'alternative'

export interface ScoredGame {
  game: GameItem
  matchScore: number
  fitTier: FitTier
  reasons: string[]
}
