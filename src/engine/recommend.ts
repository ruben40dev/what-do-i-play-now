import { GAMES } from '../data/games'
import type {
  DifficultyLevel,
  GameItem,
  GenreCluster,
  MoodId,
  QuizAnswers,
  ScoredGame,
  SessionLength,
  SocialMode,
} from '../types/game'

const MOOD_LABELS: Record<MoodId, string> = {
  action: 'Adrenalina y acción',
  story: 'Historia inmersiva',
  chill: 'Sesión relax',
  brain: 'Reto mental y táctica',
  addictive: 'Factor "una partida más"',
  horror: 'Tensión y misterio',
}

const SESSION_LABELS: Record<SessionLength, string> = {
  short: 'Encaja en 15–45 min',
  medium: 'Ideal para 1–2 h',
  long: 'Perfecto para sesión larga',
}

const SOCIAL_LABELS: Record<SocialMode, string> = {
  solo: 'Para jugar a tu bola',
  coop: 'Cooperativo con amigos',
  competitive: 'Competitivo PvP',
}

const DIFFICULTY_LABELS: Record<DifficultyLevel, string> = {
  easy: 'Accesible y sin estrés',
  balanced: 'Dificultad equilibrada',
  hardcore: 'Reto exigente',
}

const GENRE_LABELS: Record<Exclude<GenreCluster, 'any'>, string> = {
  rpg: 'RPG / Aventura',
  shooter: 'Shooter / Acción',
  indie: 'Joya Indie',
  strategy: 'Estrategia / Gestión',
  platformer: 'Plataformas',
  horror: 'Terror / Suspense',
}

function scoreSingleGame(
  game: GameItem,
  answers: QuizAnswers
): ScoredGame & { _sortScore: number } {
  let score = 0
  const reasons: string[] = []

  if (game.social.includes(answers.social)) {
    score += game.social[0] === answers.social ? 30 : 25
    reasons.push(SOCIAL_LABELS[answers.social])
  } else {
    score -= 42
  }

  const moodIndex = game.moods.indexOf(answers.mood)
  if (moodIndex === 0) {
    score += 32
    reasons.push(MOOD_LABELS[answers.mood])
  } else if (moodIndex > 0) {
    score += 22
    reasons.push(MOOD_LABELS[answers.mood])
  }

  const sessionIdx = game.sessions.indexOf(answers.session)
  if (sessionIdx === 0) {
    score += 16
    reasons.push(SESSION_LABELS[answers.session])
  } else if (sessionIdx > 0) {
    score += 11
  }

  if (game.difficulty === answers.difficulty) {
    score += 12
    if (reasons.length < 3) {
      reasons.push(DIFFICULTY_LABELS[answers.difficulty])
    }
  } else if (
    game.difficulty === 'balanced' ||
    answers.difficulty === 'balanced'
  ) {
    score += 5
  }

  const activeGenres = answers.genres.filter(
    (g): g is Exclude<GenreCluster, 'any'> => g !== 'any'
  )
  if (activeGenres.length === 0) {
    score += 8
  } else {
    const matchedGenres = activeGenres.filter((g) => game.genres.includes(g))
    if (matchedGenres.length > 0) {
      score += Math.min(14, matchedGenres.length * 10)
      if (reasons.length < 3) {
        reasons.push(GENRE_LABELS[matchedGenres[0]])
      }
    }
  }

  if (answers.specs === 'light') {
    if (game.specs === 'light') {
      score += 8
      if (reasons.length < 3) {
        reasons.push('Ligero · ideal en portátil/Deck')
      }
    } else {
      score -= 26
    }
  } else {
    score += 6
  }

  const rawPercent = Math.round(Math.min(99, Math.max(58, score)))
  return {
    game,
    matchScore: rawPercent,
    reasons: reasons.slice(0, 3),
    _sortScore: score,
  }
}

export function getTopRecommendations(
  answers: QuizAnswers,
  options?: { excludeIds?: string[]; limit?: number }
): ScoredGame[] {
  const excluded = new Set(options?.excludeIds ?? [])
  const limit = options?.limit ?? 5

  return GAMES.filter((game) => !excluded.has(game.id))
    .map((game) => scoreSingleGame(game, answers))
    .sort((a, b) => b._sortScore - a._sortScore)
    .slice(0, limit)
    .map(({ game, matchScore, reasons }) => ({
      game,
      matchScore,
      reasons,
    }))
}

export function getSteamStoreUrl(steamAppId: number) {
  return `https://store.steampowered.com/app/${steamAppId}/`
}

export function getSteamHeaderImage(steamAppId: number) {
  return `https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/${steamAppId}/header.jpg`
}
