import React, { useState } from 'react'

interface LayerLiftCardProps {
  children: React.ReactNode
  className?: string
  active?: boolean
  onClick?: () => void
  plateLabel?: string
  enableTilt?: boolean
  staggerIndex?: number
}

export const LayerLiftCard: React.FC<LayerLiftCardProps> = ({
  children,
  className = '',
  active = false,
  onClick,
  plateLabel,
  enableTilt = false,
  staggerIndex = 0,
}) => {
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, hovering: false })

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!enableTilt) return
    const rect = e.currentTarget.getBoundingClientRect()
    const px = (e.clientX - rect.left) / rect.width - 0.5
    const py = (e.clientY - rect.top) / rect.height - 0.5
    setTilt({ rx: -py * 7, ry: px * 7, hovering: true })
  }

  const handleMouseLeave = () => {
    if (!enableTilt) return
    setTilt({ rx: 0, ry: 0, hovering: false })
  }

  return (
    <div
      onClick={onClick}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{ '--stagger-delay': `${Math.min(staggerIndex * 50, 420)}ms` } as React.CSSProperties}
      className={`layer-card-wrapper stagger-item relative rounded-2xl ${onClick ? 'cursor-pointer' : ''}`}
    >
      {/* Recessed Base Layer Plate (revealed when card lifts out on hover) */}
      <div
        className={`absolute inset-0 rounded-2xl border border-dashed transition-colors duration-300 ${
          active
            ? 'border-[#C6F432]/40 bg-[#C6F432]/[0.02]'
            : 'border-white/[0.12] bg-[#060608]/80'
        }`}
      >
        {plateLabel && (
          <span className="absolute bottom-2.5 right-3.5 font-mono-data text-[10px] uppercase tracking-widest text-white/25 select-none">
            {plateLabel}
          </span>
        )}
      </div>

      {/* Elevated Foreground Card with Moving Conic-Gradient Lime Outline */}
      <div
        style={
          enableTilt && tilt.hovering
            ? {
                transform: `perspective(900px) translate3d(-3px, -10px, 0) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) scale(1.015)`,
              }
            : undefined
        }
        className={`layer-card-surface relative rounded-2xl p-[1.5px] transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          active ? 'is-active' : ''
        }`}
      >
        {/* Animated Conic Border Beam Layer */}
        <div className="layer-card-beam rounded-2xl" />

        {/* Inner Dark Obsidian Content Surface */}
        <div
          className={`relative z-10 h-full w-full rounded-[14.5px] bg-[#0C0D10] transition-colors duration-300 group-hover:bg-[#111216] ${className}`}
        >
          {children}
        </div>
      </div>
    </div>
  )
}
