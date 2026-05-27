'use client'

import { useRef, useEffect, useState } from 'react'

const ITEMS = [
  '⚡ Proteínas Premium', '🥛 Creatina Monohidratada', '🔥 Combos Especiales',
  '📦 Envíos a todo el país', '💪 Pre-Entreno', '🏋️ Local en San Vicente',
  '⭐ Mejores precios', '🚀 Resultados garantizados', '💊 Vitaminas & Suplementos',
]

export default function Ticker() {
  const innerRef = useRef<HTMLDivElement>(null)
  const [duration, setDuration] = useState(30)

  useEffect(() => {
    if (innerRef.current) {
      // Measure one copy (half of the duplicated content) to set consistent speed
      const fullWidth = innerRef.current.scrollWidth
      const oneSetPx = fullWidth / 2
      // ~80px per second → adjust to taste
      setDuration(Math.round(oneSetPx / 80))
    }
  }, [])

  return (
    <div className="tk">
      <div
        ref={innerRef}
        className="tki"
        style={{ animationDuration: `${duration}s` }}
      >
        {[...ITEMS, ...ITEMS].map((t, i) => (
          <span key={i} className="tkit">
            {t} <span className="dy">✦</span>
          </span>
        ))}
      </div>
    </div>
  )
}
