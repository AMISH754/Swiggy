import React, { useEffect, useRef } from 'react'

export const SnowfallCanvas: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let animationId = 0
    let width = window.innerWidth
    let height = window.innerHeight
    const dpr = Math.min(window.devicePixelRatio || 1, 2)

    const pointer = {
      x: -9999,
      y: -9999,
      vx: 0,
      vy: 0,
      active: false,
    }

    const resize = () => {
      width = window.innerWidth
      height = window.innerHeight
      canvas.width = Math.floor(width * dpr)
      canvas.height = Math.floor(height * dpr)
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    resize()

    const flakeCount = Math.min(130, Math.max(70, Math.floor((width * height) / 13500)))
    const createFlake = (randomY = true) => {
      const isLime = Math.random() < 0.24
      const radius = 0.9 + Math.random() * 2.1
      return {
        x: Math.random() * width,
        y: randomY ? Math.random() * height : -10 - Math.random() * 40,
        r: radius,
        baseVy: 0.45 + Math.random() * 0.95,
        baseVx: (Math.random() - 0.5) * 0.35,
        vx: 0,
        vy: 0,
        swayAmp: 0.2 + Math.random() * 0.45,
        swayFreq: 0.006 + Math.random() * 0.012,
        phase: Math.random() * Math.PI * 2,
        alpha: 0.28 + Math.random() * 0.55,
        isLime,
        isCrystal: radius > 2.25 && Math.random() < 0.45,
        rotation: Math.random() * Math.PI,
        rotSpeed: (Math.random() - 0.5) * 0.018,
      }
    }

    const flakes = Array.from({ length: flakeCount }, () => createFlake(true))

    const handlePointerMove = (clientX: number, clientY: number) => {
      if (pointer.active) {
        pointer.vx = Math.max(-18, Math.min(18, clientX - pointer.x))
        pointer.vy = Math.max(-18, Math.min(18, clientY - pointer.y))
      }
      pointer.x = clientX
      pointer.y = clientY
      pointer.active = true
    }

    const onMouseMove = (e: MouseEvent) => handlePointerMove(e.clientX, e.clientY)
    const onTouchMove = (e: TouchEvent) => {
      if (e.touches && e.touches[0]) {
        handlePointerMove(e.touches[0].clientX, e.touches[0].clientY)
      }
    }
    const onPointerLeave = () => {
      pointer.active = false
      pointer.x = -9999
      pointer.y = -9999
      pointer.vx = 0
      pointer.vy = 0
    }

    window.addEventListener('resize', resize)
    window.addEventListener('mousemove', onMouseMove, { passive: true })
    window.addEventListener('touchmove', onTouchMove, { passive: true })
    window.addEventListener('mouseleave', onPointerLeave)
    window.addEventListener('touchend', onPointerLeave)

    let tick = 0
    const interactionRadius = 135

    const drawCrystal = (x: number, y: number, r: number, rot: number, color: string, alpha: number) => {
      ctx.save()
      ctx.translate(x, y)
      ctx.rotate(rot)
      ctx.strokeStyle = color
      ctx.globalAlpha = alpha
      ctx.lineWidth = 0.85
      for (let i = 0; i < 3; i++) {
        ctx.beginPath()
        ctx.moveTo(-r * 1.35, 0)
        ctx.lineTo(r * 1.35, 0)
        ctx.stroke()
        ctx.rotate(Math.PI / 3)
      }
      ctx.restore()
    }

    const render = () => {
      tick += 1
      ctx.clearRect(0, 0, width, height)

      pointer.vx *= 0.9
      pointer.vy *= 0.9

      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i]

        if (pointer.active) {
          const dx = f.x - pointer.x
          const dy = f.y - pointer.y
          const distSq = dx * dx + dy * dy
          if (distSq < interactionRadius * interactionRadius && distSq > 0.01) {
            const dist = Math.sqrt(distSq)
            const force = (1 - dist / interactionRadius) * 0.65
            f.vx += (dx / dist) * force + pointer.vx * force * 0.14
            f.vy += (dy / dist) * force * 0.75 + pointer.vy * force * 0.12
          }
        }

        const sway = Math.sin(tick * f.swayFreq + f.phase) * f.swayAmp
        f.vx *= 0.94
        f.vy *= 0.94

        f.x += f.baseVx + sway + f.vx
        f.y += f.baseVy + f.vy
        f.rotation += f.rotSpeed + f.vx * 0.01

        if (f.y > height + 14) {
          f.y = -10
          f.x = Math.random() * width
          f.vx = 0
          f.vy = 0
        } else if (f.y < -40) {
          f.y = height + 8
        }
        if (f.x > width + 14) f.x = -10
        if (f.x < -14) f.x = width + 10

        const color = f.isLime ? '#C6F432' : '#F5F5F0'

        if (f.isCrystal) {
          drawCrystal(f.x, f.y, f.r, f.rotation, color, f.alpha)
        } else {
          ctx.beginPath()
          ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2)
          ctx.fillStyle = color
          ctx.globalAlpha = f.alpha
          ctx.fill()
        }
      }

      ctx.globalAlpha = 1
      animationId = window.requestAnimationFrame(render)
    }

    animationId = window.requestAnimationFrame(render)

    return () => {
      window.cancelAnimationFrame(animationId)
      window.removeEventListener('resize', resize)
      window.removeEventListener('mousemove', onMouseMove)
      window.removeEventListener('touchmove', onTouchMove)
      window.removeEventListener('mouseleave', onPointerLeave)
      window.removeEventListener('touchend', onPointerLeave)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-30"
    />
  )
}
