import { useState } from 'react'
import { Gamepad2 } from 'lucide-react'
import { getSteamHeaderImage } from '../engine/recommend'

interface GameCoverProps {
  steamAppId: number
  title: string
  accentColor: string
  className?: string
}

export function GameCover({
  steamAppId,
  title,
  accentColor,
  className = '',
}: GameCoverProps) {
  const [loaded, setLoaded] = useState(false)
  const [failed, setFailed] = useState(false)

  if (failed) {
    return (
      <div
        style={{
          background: `linear-gradient(135deg, ${accentColor} 0%, #151514 100%)`,
        }}
        className={`flex flex-col items-center justify-center p-5 text-center text-[#F8F7F4] ${className}`}
      >
        <Gamepad2 className="h-7 w-7 opacity-80" />
        <span className="mt-2 line-clamp-2 text-sm font-bold tracking-tight">
          {title}
        </span>
      </div>
    )
  }

  return (
    <div className={`relative overflow-hidden bg-[#ECEAE3] ${className}`}>
      {!loaded && (
        <div className="absolute inset-0 animate-pulse bg-[#E6E3DA]" />
      )}
      <img
        src={getSteamHeaderImage(steamAppId)}
        alt={`Portada de ${title}`}
        loading="lazy"
        decoding="async"
        onLoad={() => setLoaded(true)}
        onError={() => setFailed(true)}
        className={`h-full w-full object-cover transition-all duration-500 ${
          loaded ? 'opacity-100 scale-100' : 'opacity-0 scale-[1.02]'
        }`}
      />
    </div>
  )
}
