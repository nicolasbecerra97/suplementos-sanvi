export const CAT_EMOJIS: Record<string, string> = {
  proteinas: '🥛',
  creatinas: '⚡',
  combos: '🔥',
  'pre-entreno': '💥',
  vitaminas: '💊',
  'barras-proteicas': '🍫',
  pancakes: '🥞',
  magnesio: '🧲',
  'omega-3': '🐟',
  colageno: '💪',
  aminoacidos: '🔬',
  'precursores-hormonales': '⚗️',
  'isotonicas-geles': '🏃',
  shakers: '🥤',
  quemadores: '🔥',
  'ganadores-peso': '📈',
}

export const CAT_LABELS: Record<string, string> = {
  proteinas: 'Proteínas',
  creatinas: 'Creatinas',
  combos: 'Combos',
  'pre-entreno': 'Pre-Entreno',
  vitaminas: 'Vitaminas',
  'barras-proteicas': 'Barras Proteicas',
  pancakes: 'Pancakes',
  magnesio: 'Magnesio',
  'omega-3': 'Omega 3',
  colageno: 'Colágeno',
  aminoacidos: 'Aminoácidos',
  'precursores-hormonales': 'Precursores',
  'isotonicas-geles': 'Isotónicas',
  shakers: 'Shakers',
  quemadores: 'Quemadores',
  'ganadores-peso': 'Ganadores',
}

const CAT_BG: Record<string, string> = {
  proteinas: 'PROTEIN',
  creatinas: 'CREATINE',
  combos: 'COMBO',
  'pre-entreno': 'PRE-WO',
  vitaminas: 'VIT',
  'barras-proteicas': 'BAR',
  pancakes: 'PANCAKE',
  magnesio: 'MG',
  'omega-3': 'OMEGA',
  colageno: 'COLLAGEN',
  aminoacidos: 'AMINO',
  'precursores-hormonales': 'HORMONE',
  'isotonicas-geles': 'ISO',
  shakers: 'SHAKER',
  quemadores: 'BURN',
  'ganadores-peso': 'MASS',
}

export function getCatBgText(slug: string): string {
  return CAT_BG[slug] ?? slug.toUpperCase()
}

export function formatPrice(p: number): string {
  return '$' + p.toLocaleString('es-AR')
}
