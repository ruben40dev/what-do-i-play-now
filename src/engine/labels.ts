import { GAMES } from '../data/games'
import type {
  DifficultyLevel,
  GenreCluster,
  MoodId,
  QuizAnswers,
  SessionLength,
  SocialMode,
  SpecTier,
} from '../types/game'

export const CATALOG_MILESTONE_LABEL = `+${Math.floor(GAMES.length / 100) * 100}`

export const MOOD_SHORT_LABELS: Record<MoodId, string> = {
  action: 'Adrenalina',
  story: 'Historia',
  chill: 'Relax',
  brain: 'Estrategia y puzles',
  addictive: 'Partidas rápidas',
  horror: 'Tensión',
}

export const MOOD_REASON_LABELS: Record<MoodId, string> = {
  action: 'Adrenalina y acción',
  story: 'Historia inmersiva',
  chill: 'Sesión relajada',
  brain: 'Reto mental y táctica',
  addictive: 'Factor «una partida más»',
  horror: 'Tensión y misterio',
}

export const SESSION_SHORT_LABELS: Record<SessionLength, string> = {
  short: '15–45 min',
  medium: '1–2 h',
  long: 'Maratón',
}

export const SESSION_REASON_LABELS: Record<SessionLength, string> = {
  short: 'Encaja en 15–45 min',
  medium: 'Ideal para 1–2 h',
  long: 'Perfecto para sesión larga',
}

export const SOCIAL_SHORT_LABELS: Record<SocialMode, string> = {
  solo: 'En solitario',
  coop: 'Cooperativo',
  competitive: 'Competitivo',
}

export const SOCIAL_REASON_LABELS: Record<SocialMode, string> = {
  solo: 'Pensado para jugar solo',
  coop: 'Cooperativo con amigos',
  competitive: 'Competitivo en línea',
}

export const DIFFICULTY_SHORT_LABELS: Record<DifficultyLevel, string> = {
  easy: 'Accesible',
  balanced: 'Equilibrado',
  hardcore: 'Exigente',
}

export const DIFFICULTY_REASON_LABELS: Record<DifficultyLevel, string> = {
  easy: 'Accesible y sin estrés',
  balanced: 'Dificultad equilibrada',
  hardcore: 'Reto exigente',
}

export const GENRE_SHORT_LABELS: Record<GenreCluster, string> = {
  any: 'Todos los estilos',
  rpg: 'RPG / Aventura',
  shooter: 'Acción / Shooter',
  indie: 'Indie / Creativo',
  strategy: 'Estrategia / Gestión',
  platformer: 'Plataformas / Metroidvania',
  horror: 'Terror / Suspense',
}

export const SPEC_SHORT_LABELS: Record<SpecTier, string> = {
  modest: 'Equipo modesto',
  portable: 'Portátil / Deck',
  balanced: 'Equipo equilibrado',
  high: 'De calidad / Gama alta',
}

export function formatGenresSummary(genres: GenreCluster[]): string {
  const active = genres.filter((g) => g !== 'any')
  if (active.length === 0) return GENRE_SHORT_LABELS.any
  return active.map((g) => GENRE_SHORT_LABELS[g]).join(' + ')
}

export function formatFullCriteriaLine(answers: QuizAnswers): string {
  return [
    MOOD_SHORT_LABELS[answers.mood],
    SESSION_SHORT_LABELS[answers.session],
    SOCIAL_SHORT_LABELS[answers.social],
    DIFFICULTY_SHORT_LABELS[answers.difficulty],
    formatGenresSummary(answers.genres),
    SPEC_SHORT_LABELS[answers.specs],
  ].join(' · ')
}
