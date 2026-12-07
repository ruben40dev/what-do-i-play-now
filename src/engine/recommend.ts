import { GAMES } from '../data/games'
import type {
  FitTier,
  GameItem,
  GenreCluster,
  QuizAnswers,
  ScoredGame,
} from '../types/game'
import {
  DIFFICULTY_REASON_LABELS,
  GENRE_SHORT_LABELS,
  MOOD_REASON_LABELS,
  SESSION_REASON_LABELS,
  SOCIAL_REASON_LABELS,
} from './labels'

function scoreSingleGame(
  game: GameItem,
  answers: QuizAnswers
): ScoredGame & { _sortScore: number } {
  let score = 0
  const reasons: string[] = []

  const socialMatched = game.social.includes(answers.social)
  if (socialMatched) {
    score += game.social[0] === answers.social ? 30 : 25
    reasons.push(SOCIAL_REASON_LABELS[answers.social])
  } else {
    score -= 42
  }

  const moodIndex = game.moods.indexOf(answers.mood)
  const moodMatched = moodIndex >= 0
  if (moodIndex === 0) {
    score += 32
    reasons.push(MOOD_REASON_LABELS[answers.mood])
  } else if (moodIndex > 0) {
    score += 22
    reasons.push(MOOD_REASON_LABELS[answers.mood])
  }

  const sessionIdx = game.sessions.indexOf(answers.session)
  if (sessionIdx === 0) {
    score += 16
    reasons.push(SESSION_REASON_LABELS[answers.session])
  } else if (sessionIdx > 0) {
    score += 11
  }

  if (game.difficulty === answers.difficulty) {
    score += 12
    if (reasons.length < 3) {
      reasons.push(DIFFICULTY_REASON_LABELS[answers.difficulty])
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
  const maxGenrePoints =
    activeGenres.length === 0 ? 8 : activeGenres.length === 1 ? 10 : 14

  if (activeGenres.length === 0) {
    score += 8
  } else {
    const matchedGenres = activeGenres.filter((g) => game.genres.includes(g))
    if (matchedGenres.length > 0) {
      score += Math.min(14, matchedGenres.length * 10)
      if (reasons.length < 3) {
        reasons.push(GENRE_SHORT_LABELS[matchedGenres[0]])
      }
    }
  }

  const maxSpecPoints =
    answers.specs === 'modest'
      ? 10
      : answers.specs === 'portable'
        ? 9
        : answers.specs === 'balanced'
          ? 7
          : 9

  if (answers.specs === 'modest') {
    if (game.specs === 'light') {
      score += 10
      if (reasons.length < 3) {
        reasons.push('Ligero · fluido en equipo modesto')
      }
    } else {
      score -= 30
    }
  } else if (answers.specs === 'portable') {
    if (game.specs === 'light') {
      score += 9
      if (reasons.length < 3) {
        reasons.push('Ideal en portátil o Steam Deck')
      }
    } else {
      score -= 10
    }
  } else if (answers.specs === 'balanced') {
    score += 7
  } else {
    if (game.specs === 'standard') {
      score += 9
      if (reasons.length < 3) {
        reasons.push('Aprovecha un equipo de calidad')
      }
    } else {
      score += 6
    }
  }

  const maxPossible = 30 + 32 + 16 + 12 + maxGenrePoints + maxSpecPoints
  const normalized = Math.round(
    Math.min(99, Math.max(25, (score / maxPossible) * 100))
  )

  const fitTier: FitTier =
    socialMatched && moodMatched && normalized >= 78
      ? 'exact'
      : socialMatched && normalized >= 56
        ? 'close'
        : 'alternative'

  return {
    game,
    matchScore: normalized,
    fitTier,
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
    .map(({ game, matchScore, fitTier, reasons }) => ({
      game,
      matchScore,
      fitTier,
      reasons,
    }))
}

export function getSteamStoreUrl(steamAppId: number) {
  return `https://store.steampowered.com/app/${steamAppId}/`
}

export function getSteamHeaderImage(steamAppId: number) {
  return `https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/${steamAppId}/header.jpg`
}
