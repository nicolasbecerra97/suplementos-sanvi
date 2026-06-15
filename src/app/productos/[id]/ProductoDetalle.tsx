'use client'

import { useState } from 'react'
import Link from 'next/link'
import type { ComboItem, Producto, ProductoVariante } from '@/types/database'
import { useCart } from '../../components/CartProvider'
import SiteNav from '../../components/SiteNav'
import { CAT_EMOJIS, CAT_LABELS, getCatBgText, formatPrice } from '@/lib/catalog'

export default function ProductoDetalle({
  producto,
  relacionados,
  variantes,
  comboItems,
}: {
  producto: Producto
  relacionados: Producto[]
  variantes: ProductoVariante[]
  comboItems: ComboItem[]
}) {
  const { addToCart, cart } = useCart()
  const [qty, setQty] = useState(1)
  const [added, setAdded] = useState(false)
  const [ingOpen, setIngOpen] = useState(false)
  const [stockError, setStockError] = useState(false)

  const tieneVariantes = variantes.length > 0

  // Variante seleccionada: primero con stock, sino la primera
  const [varianteSel, setVarianteSel] = useState<ProductoVariante | null>(() => {
    if (!tieneVariantes) return null
    return variantes.find(v => v.stock > 0) ?? variantes[0]
  })

  // Sabor estático (cuando no hay variantes pero hay producto.sabores)
  const [saborSel, setSaborSel] = useState<string | null>(
    !tieneVariantes ? (producto.sabores?.[0] ?? null) : null
  )

  const slug = producto.categoria?.slug ?? ''

  // Precio: variante especial > oferta producto > precio base
  const precioFinal = varianteSel?.precio_especial ?? producto.precio_oferta ?? producto.precio

  // Stock efectivo
  const stockEfectivo = tieneVariantes ? (varianteSel?.stock ?? 0) : producto.stock
  const sinStock = stockEfectivo === 0

  // Cantidad ya en carrito para esta variante/producto
  const cartKey = `${producto.id}_${varianteSel?.id ?? ''}`
  const qtyInCart = cart.find(i => i.cartKey === cartKey)?.qty ?? 0
  const remainingStock = Math.max(0, stockEfectivo - qtyInCart)

  // Sabor a mostrar en WhatsApp
  const saborLabel = varianteSel?.sabor ?? saborSel

  const whatsappMsg =
    `¡Hola Suplementos Sanvi! 👋 Quiero consultar sobre el producto:\n\n` +
    `*${producto.nombre}*${saborLabel ? ` — Sabor: ${saborLabel}` : ''} — ${formatPrice(precioFinal)}` +
    `\n\n¿Tienen stock disponible?`
  const whatsappHref = `https://wa.me/5491144078728?text=${encodeURIComponent(whatsappMsg)}`

  // Combo calculations (only relevant when comboItems is populated)
  const valorIndividual = comboItems.reduce((sum, item) =>
    sum + (item.producto?.precio ?? 0) * item.cantidad, 0)
  const precioCombo = producto.precio_oferta ?? producto.precio
  const ahorro = valorIndividual - precioCombo

  const handleAdd = () => {
    if (sinStock) return
    if (qtyInCart + qty > stockEfectivo) {
      setStockError(true)
      setTimeout(() => setStockError(false), 3000)
      return
    }
    const variante = varianteSel
      ? { id: varianteSel.id, sabor: varianteSel.sabor, precio_especial: varianteSel.precio_especial, stock: varianteSel.stock }
      : undefined
    for (let i = 0; i < qty; i++) addToCart(producto, variante)
    setAdded(true)
    setTimeout(() => setAdded(false), 1800)
  }

  return (
    <>
      <SiteNav />

      <div className="det-page">
        <div className="con">
          <Link href="/productos" className="back-link">
            <i className="fa-solid fa-arrow-left" />VOLVER AL CATÁLOGO
          </Link>

          {/* Main grid */}
          <div className="det-grid">
            {/* Left — visual + combo contents */}
            <div className="det-img">
              <div className="det-img-box" style={(varianteSel?.imagen_url ?? producto.imagen_url) ? { background: '#fff' } : undefined}>
                {(varianteSel?.imagen_url ?? producto.imagen_url) ? (
                  <img src={varianteSel?.imagen_url ?? producto.imagen_url!} alt={producto.nombre} className="det-img-real" />
                ) : (
                  <>
                    <span className="det-img-bg">{getCatBgText(slug)}</span>
                    <span className="det-img-em">{CAT_EMOJIS[slug] ?? '💊'}</span>
                  </>
                )}
              </div>
              {producto.precio_oferta && (
                <span className="pbdg bh det-offer-badge">Oferta</span>
              )}

              {/* Combo contents — below image, same width */}
              {comboItems.length > 0 && (
                <div className="det-combo-section">
                  <div className="det-combo-title">QUÉ INCLUYE ESTE COMBO</div>
                  <div className="det-combo-list">
                    {comboItems.map(item => (
                      <div key={item.id} className="det-combo-item">
                        <div className="det-combo-img">
                          {item.producto?.imagen_url ? (
                            <img src={item.producto.imagen_url} alt={item.producto?.nombre} />
                          ) : (
                            <i className="fa-solid fa-box" style={{ color: 'var(--tm)', fontSize: '1.1rem' }} />
                          )}
                        </div>
                        <div className="det-combo-info">
                          <div className="det-combo-nombre">
                            {item.cantidad > 1 && <span className="det-combo-qty">x{item.cantidad} </span>}
                            {item.producto?.nombre ?? 'Producto'}
                          </div>
                          <div className="det-combo-precio">
                            {formatPrice((item.producto?.precio ?? 0) * item.cantidad)}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="det-combo-ahorro">
                    <div className="det-combo-ahorro-row">
                      <span>Valor individual total</span>
                      <span className="det-combo-tachado">{formatPrice(valorIndividual)}</span>
                    </div>
                    <div className="det-combo-ahorro-row det-combo-ahorro-combo">
                      <span>Precio combo</span>
                      <span className="det-combo-precio-final">{formatPrice(precioCombo)}</span>
                    </div>
                    {ahorro > 0 && (
                      <div className="det-combo-ahorro-total">
                        <i className="fa-solid fa-tag" />
                        Ahorrás <strong>{formatPrice(ahorro)}</strong>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Right — info */}
            <div className="det-info">
              <div className="det-cat">{CAT_LABELS[slug] ?? producto.categoria?.nombre ?? ''}</div>
              {producto.marca && (
                <div style={{ fontFamily: 'var(--fb)', fontSize: '.75rem', color: 'var(--tm)', marginTop: '.2rem' }}>
                  {producto.marca.nombre}
                </div>
              )}

              {/* Peso neto badge */}
              {producto.peso_neto && (
                <div className="det-peso-badge">
                  <i className="fa-solid fa-weight-hanging" />
                  {producto.peso_neto}
                </div>
              )}

              <h1 className="det-name">{producto.nombre}</h1>

              <div className="det-prices">
                {producto.precio_oferta ? (
                  <>
                    <span className="det-price">{formatPrice(precioFinal)}</span>
                    <span className="det-price-og">{formatPrice(producto.precio)}</span>
                  </>
                ) : (
                  <span className="det-price">{formatPrice(precioFinal)}</span>
                )}
              </div>

              {producto.descripcion && (
                <p className="det-desc">{producto.descripcion}</p>
              )}

              {/* Sabores desde variantes (dinámico, con stock) */}
              {tieneVariantes && (
                <div className="det-sabores-wrap">
                  <div className="det-sabores-label">
                    <i className="fa-solid fa-palette" />SABORES DISPONIBLES
                  </div>
                  <div className="det-sabores">
                    {variantes.map(v => (
                      <button
                        key={v.id}
                        className={[
                          'det-sabor-pill',
                          varianteSel?.id === v.id ? 'sel' : '',
                          v.stock === 0 ? 'oos' : '',
                        ].filter(Boolean).join(' ')}
                        onClick={() => { if (v.stock > 0) { setVarianteSel(v); setQty(1); setStockError(false) } }}
                        disabled={v.stock === 0}
                        title={v.stock === 0 ? 'Sin stock' : undefined}
                      >
                        {v.sabor}
                        {v.stock === 0 && <span className="det-oos-tag">sin stock</span>}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Sabores estáticos (cuando no hay variantes) */}
              {!tieneVariantes && producto.sabores && producto.sabores.length > 0 && (
                <div className="det-sabores-wrap">
                  <div className="det-sabores-label">
                    <i className="fa-solid fa-palette" />SABORES DISPONIBLES
                  </div>
                  <div className="det-sabores">
                    {producto.sabores.map(s => (
                      <button
                        key={s}
                        className={`det-sabor-pill${saborSel === s ? ' sel' : ''}`}
                        onClick={() => setSaborSel(s)}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Stock de la variante seleccionada */}
              {tieneVariantes && varianteSel && (
                <div className={`det-variant-stock${sinStock ? ' oos' : ''}`}>
                  <i className={`fa-solid ${sinStock ? 'fa-circle-xmark' : 'fa-circle-check'}`} />
                  {sinStock
                    ? 'Sin stock para este sabor'
                    : varianteSel.stock < 10
                      ? `¡Quedan ${varianteSel.stock} unidades!`
                      : 'En stock'}
                </div>
              )}

              {/* Cantidad */}
              <div className="det-qty-row">
                <span className="det-qty-label">Cantidad</span>
                <div className="det-qty">
                  <button className="qb" onClick={() => setQty(q => Math.max(1, q - 1))}>
                    <i className="fa-solid fa-minus" />
                  </button>
                  <span className="qd">{qty}</span>
                  <button className="qb" onClick={() => setQty(q => q + 1)} disabled={qty >= remainingStock}>
                    <i className="fa-solid fa-plus" />
                  </button>
                </div>
              </div>

              {stockError && (
                <div className="det-stock-error">
                  <i className="fa-solid fa-circle-xmark" />
                  No hay suficiente stock disponible
                </div>
              )}

              {/* CTAs */}
              <div className="det-ctas">
                <button className="det-add-btn" onClick={handleAdd} disabled={sinStock || remainingStock === 0}>
                  {sinStock
                    ? <><i className="fa-solid fa-ban" />SIN STOCK</>
                    : added
                      ? <><i className="fa-solid fa-check" />¡AGREGADO AL CARRITO!</>
                      : <><i className="fa-solid fa-bag-shopping" />AGREGAR AL CARRITO</>
                  }
                </button>
                <a href={whatsappHref} target="_blank" rel="noopener noreferrer" className="det-wa-btn">
                  <i className="fa-brands fa-whatsapp" />CONSULTAR POR WHATSAPP
                </a>
              </div>

              {/* Beneficios */}
              {producto.beneficios && producto.beneficios.length > 0 && (
                <div className="det-beneficios">
                  <div className="det-section-label">
                    <i className="fa-solid fa-star" />BENEFICIOS
                  </div>
                  <ul className="det-ben-list">
                    {producto.beneficios.map((b, i) => (
                      <li key={i} className="det-ben-item">
                        <i className="fa-solid fa-check det-ben-check" />{b}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Stock general (sin variantes) */}
              {!tieneVariantes && stockEfectivo > 0 && (
                <div className="det-stock">
                  <i className="fa-solid fa-circle-check" />
                  {stockEfectivo < 10
                    ? `¡Solo quedan ${stockEfectivo} unidades!`
                    : 'En stock · Envíos a todo el país'}
                </div>
              )}
            </div>
          </div>

          {/* Modo de uso + Ingredientes */}
          {(producto.modo_uso || producto.ingredientes) && (
            <div className="det-extras">
              {producto.modo_uso && (
                <div className="det-extra-card">
                  <div className="det-extra-head">
                    <div className="det-extra-icon"><i className="fa-solid fa-flask" /></div>
                    <div className="det-extra-title">MODO DE USO</div>
                  </div>
                  <p className="det-extra-body">{producto.modo_uso}</p>
                </div>
              )}
              {producto.ingredientes && (
                <div className="det-extra-card">
                  <button
                    className="det-ing-toggle"
                    onClick={() => setIngOpen(o => !o)}
                    aria-expanded={ingOpen}
                  >
                    <div className="det-extra-head">
                      <div className="det-extra-icon"><i className="fa-solid fa-list-ul" /></div>
                      <div className="det-extra-title">INGREDIENTES</div>
                    </div>
                    <i className={`fa-solid fa-chevron-down det-ing-chevron${ingOpen ? ' open' : ''}`} />
                  </button>
                  {ingOpen && (
                    <p className="det-extra-body det-ing-body">{producto.ingredientes}</p>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Relacionados */}
          {relacionados.length > 0 && (
            <div className="det-related">
              <div className="stag">Más productos</div>
              <h2 className="sti2">TAMBIÉN TE <span className="hl">PUEDE INTERESAR</span></h2>
              <div className="pg">
                {relacionados.map(p => {
                  const rSlug = p.categoria?.slug ?? ''
                  return (
                    <Link key={p.id} href={`/productos/${p.id}`} className="pc det-rel-card">
                      <div className="pic" style={p.imagen_url ? { background: '#fff' } : undefined}>
                        {p.imagen_url ? (
                          <img src={p.imagen_url} alt={p.nombre} className="pic-img" />
                        ) : (
                          <>
                            <span className="pbgt">{getCatBgText(rSlug)}</span>
                            <span className="pem">{CAT_EMOJIS[rSlug] ?? '💊'}</span>
                          </>
                        )}
                      </div>
                      <div className="pnf">
                        <div className="pcat">{CAT_LABELS[rSlug] ?? p.categoria?.nombre ?? ''}</div>
                        <div className="pname">{p.nombre}</div>
                        <div className="pfoot">
                          <span className="pprice">{formatPrice(p.precio_oferta ?? p.precio)}</span>
                          <span className="det-rel-arrow"><i className="fa-solid fa-arrow-right" /></span>
                        </div>
                      </div>
                    </Link>
                  )
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      <a
        href="https://wa.me/5491144078728?text=Hola!%20Vi%20su%20p%C3%A1gina%20y%20quiero%20consultar%20sobre%20sus%20productos%20%F0%9F%92%AA"
        target="_blank"
        rel="noopener noreferrer"
        className="wa"
      >
        <i className="fa-brands fa-whatsapp" /><span>Consultá aquí</span>
      </a>
    </>
  )
}
