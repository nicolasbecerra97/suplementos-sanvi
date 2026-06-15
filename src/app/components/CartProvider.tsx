'use client'

import { createContext, useContext, useState, useMemo, useCallback, type ReactNode } from 'react'
import { formatPrice } from '@/lib/catalog'

export type CartItem = {
  cartKey: string       // `${producto_id}_${variante_id || ''}` — clave única por variante
  id: string
  variante_id?: string
  nombre: string
  marca?: string
  sabor?: string
  precio: number
  imagen_url: string | null
  categoriaSlug: string
  qty: number
  stock: number
}

type MinProduct = {
  id: string
  nombre: string
  precio: number
  precio_oferta: number | null
  imagen_url: string | null
  stock: number
  marca?: { nombre: string }
  categoria?: { slug: string }
  variantes?: { imagen_url: string | null }[]
}

type VarianteInfo = {
  id: string
  sabor: string
  precio_especial: number | null
  stock: number
}

type CartContextType = {
  cart: CartItem[]
  cartCount: number
  cartTotal: number
  cartOpen: boolean
  setCartOpen: (v: boolean) => void
  addToCart: (p: MinProduct, variante?: VarianteInfo) => void
  removeFromCart: (cartKey: string) => void
  changeQty: (cartKey: string, delta: number) => void
  whatsappHref: string
}

const CartContext = createContext<CartContextType | null>(null)

export function useCart() {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error('useCart must be inside CartProvider')
  return ctx
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>([])
  const [cartOpen, setCartOpen] = useState(false)

  const addToCart = useCallback((p: MinProduct, variante?: VarianteInfo) => {
    const cartKey = `${p.id}_${variante?.id ?? ''}`
    const itemStock = variante?.stock ?? p.stock
    setCart(prev => {
      const ex = prev.find(i => i.cartKey === cartKey)
      if (ex) {
        if (ex.qty >= itemStock) return prev
        return prev.map(i => i.cartKey === cartKey ? { ...i, qty: i.qty + 1 } : i)
      }
      return [...prev, {
        cartKey,
        id: p.id,
        variante_id: variante?.id,
        nombre: p.nombre,
        marca: p.marca?.nombre,
        sabor: variante?.sabor,
        precio: variante?.precio_especial ?? p.precio_oferta ?? p.precio,
        imagen_url: p.imagen_url,
        categoriaSlug: p.categoria?.slug ?? '',
        qty: 1,
        stock: itemStock,
      }]
    })
    setCartOpen(true)
  }, [])

  const removeFromCart = useCallback((cartKey: string) => {
    setCart(prev => prev.filter(i => i.cartKey !== cartKey))
  }, [])

  const changeQty = useCallback((cartKey: string, delta: number) => {
    setCart(prev => {
      const item = prev.find(i => i.cartKey === cartKey)
      if (!item) return prev
      if (item.qty + delta <= 0) return prev.filter(i => i.cartKey !== cartKey)
      if (delta > 0 && item.qty >= item.stock) return prev
      return prev.map(i => i.cartKey === cartKey ? { ...i, qty: i.qty + delta } : i)
    })
  }, [])

  const cartTotal = cart.reduce((s, i) => s + i.precio * i.qty, 0)
  const cartCount = cart.reduce((s, i) => s + i.qty, 0)

  const whatsappHref = useMemo(() => {
    if (!cart.length) return '#'
    let msg = 'Hola! Quiero hacer el siguiente pedido:\n\n'
    cart.forEach(i => {
      const parts = [i.nombre, i.marca].filter(Boolean).join(' - ')
      const label = i.sabor ? `${parts} (${i.sabor})` : parts
      msg += `• ${label} x${i.qty} - ${formatPrice(i.precio * i.qty)}\n`
    })
    msg += `\nTotal: ${formatPrice(cartTotal)}`
    return `https://wa.me/5491144078728?text=${encodeURIComponent(msg)}`
  }, [cart, cartTotal])

  return (
    <CartContext.Provider value={{
      cart, cartCount, cartTotal, cartOpen, setCartOpen,
      addToCart, removeFromCart, changeQty, whatsappHref,
    }}>
      {children}
    </CartContext.Provider>
  )
}
