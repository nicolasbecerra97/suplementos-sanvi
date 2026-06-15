'use client'

import { useEffect } from 'react'
import Link from 'next/link'
import { useCart } from './CartProvider'
import { CAT_EMOJIS, formatPrice } from '@/lib/catalog'

export default function CartDrawer() {
  const { cart, cartOpen, setCartOpen, cartTotal, whatsappHref, removeFromCart, changeQty } = useCart()

  useEffect(() => {
    document.body.style.overflow = cartOpen ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [cartOpen])

  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') setCartOpen(false) }
    document.addEventListener('keydown', handler)
    return () => document.removeEventListener('keydown', handler)
  }, [setCartOpen])

  return (
    <>
      <div className={`co${cartOpen ? ' o' : ''}`} onClick={() => setCartOpen(false)} />
      <aside className={`cs${cartOpen ? ' o' : ''}`}>
        <div className="ch2">
          <h2 className="ct">MI <span>CARRITO</span></h2>
          <button className="cc" onClick={() => setCartOpen(false)}>
            <i className="fa-solid fa-xmark" />
          </button>
        </div>
        <div className="ci">
          {!cart.length ? (
            <div className="ce">
              <i className="fa-solid fa-bag-shopping" />
              <p>Tu carrito está vacío</p>
            </div>
          ) : (
            cart.map(item => (
              <div key={item.cartKey} className="cit">
                <Link
                  href={`/productos/${item.id}`}
                  className="cit-link"
                  onClick={() => setCartOpen(false)}
                >
                  <div className="cii">
                    {item.imagen_url ? (
                      <div className="cii-img">
                        <img src={item.imagen_url} alt={item.nombre} />
                      </div>
                    ) : (
                      <div className="cii-emoji">{CAT_EMOJIS[item.categoriaSlug] ?? '💊'}</div>
                    )}
                  </div>
                  <div className="cit-meta">
                    <div className="cin">{item.nombre}</div>
                    {item.sabor && <div className="cin-sabor">{item.sabor}</div>}
                  </div>
                </Link>
                <div className="cit-body">
                  <div className="cip">{formatPrice(item.precio)}</div>
                  <div className="cic">
                    <button className="qb" onClick={() => changeQty(item.cartKey, -1)}>
                      <i className="fa-solid fa-minus" />
                    </button>
                    <span className="qd">{item.qty}</span>
                    <button className="qb" onClick={() => changeQty(item.cartKey, 1)} disabled={item.qty >= item.stock}>
                      <i className="fa-solid fa-plus" />
                    </button>
                  </div>
                </div>
                <button className="cir" onClick={() => removeFromCart(item.cartKey)}>
                  <i className="fa-solid fa-trash" />
                </button>
              </div>
            ))
          )}
        </div>
        {cart.length > 0 && (
          <div className="cf2">
            <div className="cst">
              <span className="csl">Total del pedido</span>
              <span className="csa">{formatPrice(cartTotal)}</span>
            </div>
            <a href={whatsappHref} target="_blank" rel="noopener noreferrer" className="bco">
              <i className="fa-brands fa-whatsapp" />PEDIR POR WHATSAPP
            </a>
          </div>
        )}
      </aside>
    </>
  )
}
