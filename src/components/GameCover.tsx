import { useState } from 'react'
import { Gamepad2 } from 'lucide-react'
import { getSteamHeaderImage } from '../engine/recommend'

interface GameCoverProps {
  steamAppId: number
  title: string
  accentColor: string
  className?: string
  priority?: boolean
}

function CoverImageInner({
  steamAppId,
  title,
  accentColor,
  className = '',
  priority = false,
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
    <div className={`relative overflow-hidden bg-[#151822] ${className}`}>
      {!loaded && (
        <div className="absolute inset-0 animate-pulse bg-[#1B1F2C]" />
      )}
      <img
        src={getSteamHeaderImage(steamAppId)}
        alt={`Portada de ${title}`}
        crossOrigin="anonymous"
        loading={priority ? 'eager' : 'lazy'}
        decoding="async"
        onLoad={() => setLoaded(true)}
        onError={() => setFailed(true)}
        className={`h-full w-full object-cover transition-all duration-500 ${
          loaded ? 'scale-100 opacity-100' : 'scale-[1.02] opacity-0'
        }`}
      />
    </div>
  )
}

export function GameCover(props: GameCoverProps) {
  return <CoverImageInner key={props.steamAppId} {...props} />
}
