'use client'

import { useState, useEffect } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useCart } from './CartProvider'

export default function SiteNav() {
  const { cartCount, setCartOpen } = useCart()
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 50)
    window.addEventListener('scroll', handler, { passive: true })
    return () => window.removeEventListener('scroll', handler)
  }, [])

  return (
    <nav id="nav" className={scrolled ? 's' : ''}>
      <div className="ni">
        <Link href="/" className="nl">
          <div className="logo-wrap">
            <Image src="/logo.jpeg" alt="Suplementos Sanvi" width={38} height={38} />
          </div>
          <span className="nlt">SUPLEMENTOS <span>SANVI</span></span>
        </Link>
        <ul className="nm">
          <li><Link href="/#productos">Productos</Link></li>
          <li><Link href="/#nosotros">Nosotros</Link></li>
          <li><Link href="/#envios">Envíos</Link></li>
          <li><Link href="/#contacto">Contacto</Link></li>
        </ul>
        <div className="na">
          <button className="nc" title="Carrito" onClick={() => setCartOpen(true)}>
            <i className="fa-solid fa-bag-shopping" />
            <span className={`nbg${cartCount > 0 ? ' v' : ''}`}>{cartCount}</span>
          </button>
        </div>
      </div>
    </nav>
  )
}
