'use client'

import Link from 'next/link'
import { useState, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import type { Producto, Categoria } from '@/types/database'
import SiteNav from '../components/SiteNav'
import { CAT_EMOJIS, CAT_LABELS, getCatBgText, formatPrice } from '@/lib/catalog'

export default function ProductosClient({
  productos,
  categorias,
}: {
  productos: Producto[]
  categorias: Categoria[]
}) {
  const router = useRouter()
  const [filter, setFilter] = useState('todos')
  const [sort, setSort] = useState('default')
  const [searchQ, setSearchQ] = useState('')

  const filtered = useMemo(() => {
    let arr = filter === 'todos'
      ? [...productos]
      : productos.filter(p => p.categoria?.slug === filter)

    if (searchQ.trim()) {
      const q = searchQ.toLowerCase()
      arr = arr.filter(p =>
        p.nombre.toLowerCase().includes(q) ||
        p.descripcion?.toLowerCase().includes(q) ||
        (CAT_LABELS[p.categoria?.slug ?? ''] ?? '').toLowerCase().includes(q)
      )
    }

    if (sort === 'asc') arr.sort((a, b) => a.precio - b.precio)
    else if (sort === 'desc') arr.sort((a, b) => b.precio - a.precio)
    return arr
  }, [productos, filter, sort, searchQ])

  return (
    <>
      <SiteNav />

      <div className="prod-page">
        {/* Page header */}
        <div className="prod-hero">
          <div className="prod-hero-bg" />
          <div className="prod-hero-beam" />
          <div className="prod-hero-beam2" />

          <div className="con prod-hero-inner">
            <div className="prod-hero-left">
              <div className="prod-htag">CATÁLOGO</div>
              <h1 className="prod-htitle">TODOS LOS <span className="hl">PRODUCTOS</span></h1>
              <p className="prod-hsub">San Vicente · Buenos Aires</p>
            </div>
            <div className="prod-hero-ghost" aria-hidden="true">SANVI</div>
          </div>

          {/* Search integrated in header */}
          <div className="con prod-hero-search">
            <div className="prod-si">
              <i className="fa-solid fa-magnifying-glass prod-si-icon" />
              <input
                type="text"
                placeholder="Buscar producto..."
                value={searchQ}
                onChange={e => setSearchQ(e.target.value)}
                autoComplete="off"
              />
              {searchQ && (
                <button className="prod-si-clear" onClick={() => setSearchQ('')}>
                  <i className="fa-solid fa-xmark" />
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="con">

          {/* Mobile pills (hidden on desktop) */}
          <div className="prod-pills-mobile">
            <button className={`fp${filter === 'todos' ? ' a' : ''}`} onClick={() => setFilter('todos')}>
              Todos
            </button>
            {categorias.map(cat => (
              <button
                key={cat.id}
                className={`fp${filter === cat.slug ? ' a' : ''}`}
                onClick={() => setFilter(cat.slug)}
              >
                {CAT_EMOJIS[cat.slug] ?? '💊'} {cat.nombre}
              </button>
            ))}
          </div>

          {/* Sidebar + grid layout */}
          <div className="prod-layout">
            {/* Sticky sidebar (desktop only) */}
            <aside className="prod-sidebar">
              <div className="prod-sb-title">Categorías</div>
              <button
                className={`prod-sb-cat${filter === 'todos' ? ' a' : ''}`}
                onClick={() => setFilter('todos')}
              >
                <span className="prod-sb-icon">🏪</span>Todos
              </button>
              {categorias.map(cat => (
                <button
                  key={cat.id}
                  className={`prod-sb-cat${filter === cat.slug ? ' a' : ''}`}
                  onClick={() => setFilter(cat.slug)}
                >
                  <span className="prod-sb-icon">{CAT_EMOJIS[cat.slug] ?? '💊'}</span>
                  {cat.nombre}
                </button>
              ))}
            </aside>

            {/* Main content */}
            <div className="prod-main">
              <div className="prod-topbar">
                <p className="prod-count">
                  {filtered.length} producto{filtered.length !== 1 ? 's' : ''}
                  {searchQ && ` para "${searchQ}"`}
                </p>
                <div className="pss">
                  <span>Ordenar:</span>
                  <select className="ps" value={sort} onChange={e => setSort(e.target.value)}>
                    <option value="default">Destacados</option>
                    <option value="asc">Menor precio</option>
                    <option value="desc">Mayor precio</option>
                  </select>
                </div>
              </div>

              <div className="pg">
                {!filtered.length ? (
                  <div className="np">No se encontraron productos.</div>
                ) : (
                  filtered.map(p => {
                    const slug = p.categoria?.slug ?? ''
                    const hasOffer = p.precio_oferta !== null
                    const cardImg = p.imagen_url
                    const totalStock = (p.variantes?.length ?? 0) > 0
                      ? (p.variantes?.reduce((s, v) => s + v.stock, 0) ?? 0)
                      : p.stock
                    const sinStock = totalStock === 0
                    return (
                      <Link key={p.id} href={`/productos/${p.id}`} className="pc pc-browse">
                        {hasOffer && <span className="pbdg bh">Oferta</span>}
                        <div className="pic" style={cardImg ? { background: '#fff' } : undefined}>
                          {cardImg ? (
                            <img src={cardImg} alt={p.nombre} className="pic-img" />
                          ) : (
                            <>
                              <span className="pbgt">{getCatBgText(slug)}</span>
                              <span className="pem">{CAT_EMOJIS[slug] ?? '💊'}</span>
                            </>
                          )}
                        </div>
                        <div className="pnf pc-link-nf">
                          <div className="pcat">{CAT_LABELS[slug] ?? p.categoria?.nombre ?? ''}</div>
                          {p.marca && <div className="pmarca">{p.marca.nombre}</div>}
                          <div className="pname">{p.nombre}</div>
                          <div className="pdesc">{p.descripcion}</div>
                        </div>
                        <div className="pfoot pc-foot-sep">
                          <span className="pprice">{formatPrice(p.precio_oferta ?? p.precio)}</span>
                          <button
                            className="badd"
                            disabled={sinStock}
                            onClick={e => { e.preventDefault(); e.stopPropagation(); router.push(`/productos/${p.id}`) }}
                          >
                            {sinStock ? 'Sin stock' : <><i className="fa-solid fa-plus" />AGREGAR</>}
                          </button>
                        </div>
                      </Link>
                    )
                  })
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* WhatsApp float */}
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
