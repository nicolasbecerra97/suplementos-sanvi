'use client'

import { useEffect, useRef, useState, useMemo } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import type { Producto, Categoria } from '@/types/database'
import { useCart } from './CartProvider'
import { CAT_EMOJIS, CAT_LABELS, getCatBgText, formatPrice } from '@/lib/catalog'
import Ticker from './Ticker'

export default function HomePage({
  productos,
  categorias,
}: {
  productos: Producto[]
  categorias: Categoria[]
}) {
  const { cartOpen, setCartOpen, addToCart, cartCount } = useCart()
  const router = useRouter()
  const [searchOpen, setSearchOpen] = useState(false)
  const [filter, setFilter] = useState('todos')
  const [sort, setSort] = useState('default')
  const [searchQ, setSearchQ] = useState('')
  const [navScrolled, setNavScrolled] = useState(false)

  const searchInputRef = useRef<HTMLInputElement>(null)

  // Nav scroll
  useEffect(() => {
    const handler = () => setNavScrolled(window.scrollY > 50)
    window.addEventListener('scroll', handler, { passive: true })
    return () => window.removeEventListener('scroll', handler)
  }, [])

  // Escape key — only closes search (cart escape is in CartDrawer)
  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') setSearchOpen(false) }
    document.addEventListener('keydown', handler)
    return () => document.removeEventListener('keydown', handler)
  }, [])

  // Body overflow for search overlay only (cart overflow managed by CartDrawer)
  useEffect(() => {
    document.body.style.overflow = searchOpen ? 'hidden' : ''
  }, [searchOpen])

  // Search focus
  useEffect(() => {
    if (searchOpen) setTimeout(() => searchInputRef.current?.focus(), 80)
    else setSearchQ('')
  }, [searchOpen])

  // Scroll reveal
  useEffect(() => {
    const observer = new IntersectionObserver(
      entries => entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('vis') }),
      { threshold: 0.1 },
    )
    document.querySelectorAll('.rv').forEach(el => observer.observe(el))
    return () => observer.disconnect()
  }, [])

  // Counter animation
  useEffect(() => {
    const animNum = (el: Element) => {
      const target = parseInt(el.getAttribute('data-count') ?? '0')
      if (!target) return
      let n = 0
      const inc = target / (1600 / 16)
      const timer = setInterval(() => {
        n += inc
        if (n >= target) { el.textContent = target.toLocaleString('es-AR'); clearInterval(timer) }
        else el.textContent = Math.floor(n).toLocaleString('es-AR')
      }, 16)
    }
    const observer = new IntersectionObserver(
      entries => entries.forEach(e => {
        if (e.isIntersecting && !e.target.getAttribute('data-done')) {
          e.target.setAttribute('data-done', '1')
          animNum(e.target)
        }
      }),
      { threshold: 0.5 },
    )
    document.querySelectorAll('[data-count]').forEach(el => observer.observe(el))
    return () => observer.disconnect()
  }, [])

  // Always exactly 8. Default keeps server order (orden asc). Price sorts on all products.
  const displayedProducts = useMemo(() => {
    let arr = filter === 'todos'
      ? [...productos]
      : productos.filter(p => p.categoria?.slug === filter)
    if (sort === 'asc') arr.sort((a, b) => a.precio - b.precio)
    else if (sort === 'desc') arr.sort((a, b) => b.precio - a.precio)
    return arr.slice(0, 8)
  }, [productos, filter, sort])

  const searchResults = useMemo(() => {
    if (!searchQ.trim()) return []
    const q = searchQ.toLowerCase()
    return productos.filter(p =>
      p.nombre.toLowerCase().includes(q) ||
      p.categoria?.slug?.includes(q) ||
      p.descripcion?.toLowerCase().includes(q),
    )
  }, [productos, searchQ])

  const catCounts = useMemo(() => {
    const counts: Record<string, number> = {}
    productos.forEach(p => {
      const slug = p.categoria?.slug ?? ''
      if (slug) counts[slug] = (counts[slug] ?? 0) + 1
    })
    return counts
  }, [productos])

  const scrollTo = (id: string) => {
    const el = document.getElementById(id)
    if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 76, behavior: 'smooth' })
  }

  const handleCategoryClick = (slug: string) => {
    setFilter(slug)
    scrollTo('productos')
  }

  return (
    <>
      {/* Search overlay */}
      <div
        className={`so${searchOpen ? ' o' : ''}`}
        onClick={e => { if (e.target === e.currentTarget) setSearchOpen(false) }}
      >
        <div className="sb">
          <div className="sbh">
            <i className="fa-solid fa-magnifying-glass" />
            <input
              ref={searchInputRef}
              type="text"
              className="si"
              placeholder="Buscar suplemento..."
              autoComplete="off"
              value={searchQ}
              onChange={e => setSearchQ(e.target.value)}
            />
            <button className="sc" onClick={() => setSearchOpen(false)}>
              <i className="fa-solid fa-xmark" />
            </button>
          </div>
          <div className="sr">
            {searchQ.trim() && !searchResults.length && (
              <div className="sr-empty">Sin resultados</div>
            )}
            {searchResults.map(p => (
              <div
                key={p.id}
                className="pc"
                onClick={() => { setSearchOpen(false); addToCart(p) }}
              >
                <div className="pic pic-sm" style={p.imagen_url ? { background: '#fff' } : undefined}>
                  {p.imagen_url ? (
                    <img src={p.imagen_url} alt={p.nombre} className="pic-img" />
                  ) : (
                    <span className="pem">{CAT_EMOJIS[p.categoria?.slug ?? ''] ?? '💊'}</span>
                  )}
                </div>
                <div className="pnf">
                  <div className="pname pname-sm">{p.nombre}</div>
                  <div className="pprice pprice-sm">
                    {formatPrice(p.precio_oferta ?? p.precio)}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav id="nav" className={navScrolled ? 's' : ''}>
        <div className="ni">
          <a href="#home" className="nl" onClick={e => { e.preventDefault(); scrollTo('home') }}>
            <div className="logo-wrap">
              <Image src="/logo.jpeg" alt="Suplementos Sanvi" width={38} height={38} />
            </div>
            <span className="nlt">SUPLEMENTOS <span>SANVI</span></span>
          </a>
          <ul className="nm">
            {([
              { id: 'productos',  label: 'Productos'  },
              { id: 'nosotros',   label: 'Nosotros'   },
              { id: 'envios',     label: 'Envíos'     },
              { id: 'contacto',   label: 'Contacto'   },
            ] as const).map(({ id, label }) => (
              <li key={id}>
                <a href={`#${id}`} onClick={e => { e.preventDefault(); scrollTo(id) }}>
                  {label}
                </a>
              </li>
            ))}
          </ul>
          <div className="na">
            <button className="nb" title="Buscar" onClick={() => setSearchOpen(true)}>
              <i className="fa-solid fa-magnifying-glass" />
            </button>
            <button className="nc" title="Carrito" onClick={() => setCartOpen(true)}>
              <i className="fa-solid fa-bag-shopping" />
              <span className={`nbg${cartCount > 0 ? ' v' : ''}`}>{cartCount}</span>
            </button>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="hero" id="home">
        <div className="hbg" />
        <div className="hbm" /><div className="hbm2" />
        <div className="wm wm-hero"><img src="/logoPNG.png" alt="" aria-hidden="true" /></div>
        <div className="hc">
          <div className="htxt">
            <div className="htag"><span className="dot2" />San Vicente · Buenos Aires</div>
            <h1 className="ht">
              <span className="l1">POTENCIA</span><br />
              <span className="l2">TU</span><br />
              <span className="l3">RENDIMIENTO</span>
            </h1>
            <p className="hs">Los mejores suplementos deportivos en San Vicente. Calidad premium, precios imbatibles y asesoramiento real para alcanzar tus objetivos.</p>
            <div className="hctas">
              <Link href="/productos" className="bp1">
                <i className="fa-solid fa-bolt" />VER CATÁLOGO
              </Link>
              <a href="https://www.instagram.com/suplementos.sanvi" target="_blank" rel="noopener noreferrer" className="bp2">
                <i className="fa-brands fa-instagram" />INSTAGRAM
              </a>
            </div>
          </div>
          <div className="hv">
            <div className="hbl">SANVI</div>
            <div className="hps">
              <a href="#productos" className="hpc" onClick={e => { e.preventDefault(); scrollTo('productos') }}>
                <span className="hci">🥛</span>
                <span className="hcn">Proteínas</span>
                <span className="hcp">desde $38.500</span>
              </a>
              <a href="#productos" className="hpc" onClick={e => { e.preventDefault(); scrollTo('productos') }}>
                <span className="hci">⚡</span>
                <span className="hcn">Creatinas</span>
                <span className="hcp">desde $15.000</span>
              </a>
              <a href="#productos" className="hpc ft" onClick={e => { e.preventDefault(); scrollTo('productos') }}>
                <span className="hci">🔥</span>
                <div>
                  <span className="hcn">Combos especiales</span><br />
                  <span className="hcp">desde $43.000</span>
                </div>
              </a>
            </div>
          </div>
        </div>
        <div className="hscr"><div className="sline" /><span>Scroll</span></div>
      </section>

      {/* Stats */}
      <div className="sb2">
        <div className="sbi">
          <div className="sti">
            <i className="fa-solid fa-users stic" />
            <div><div className="stn" data-count="958">0</div><div className="stl">Seguidores</div></div>
          </div>
          <div className="sti">
            <i className="fa-solid fa-truck stic" />
            <div><div className="stn">TODO EL</div><div className="stl">País · Envíos</div></div>
          </div>
          <div className="sti">
            <i className="fa-solid fa-shop stic" />
            <div><div className="stn">#1</div><div className="stl">En San Vicente</div></div>
          </div>
          <div className="sti">
            <i className="fa-solid fa-clock stic" />
            <div><div className="stn">LUN–SAB</div><div className="stl">09–13 · 16:30–21</div></div>
          </div>
        </div>
      </div>

      {/* Ticker */}
      <Ticker />

      {/* Categories */}
      <section className="catsec" id="categorias">
        <div className="con">
          <div className="sh rv">
            <div className="stag">Categorías</div>
            <h2 className="sti2">EXPLORÁ <span className="hl">NUESTROS</span><br />PRODUCTOS</h2>
          </div>
          <div className="catg">
            {categorias.map((cat, i) => (
              <button
                key={cat.id}
                className={`catc rv${i > 0 ? ` d${Math.min(i, 4)}` : ''}`}
                onClick={() => handleCategoryClick(cat.slug)}
              >
                <div className="cati">{CAT_EMOJIS[cat.slug] ?? '💊'}</div>
                <span className="catn">{cat.nombre}</span>
                <span className="catct">{catCounts[cat.slug] ?? 0} productos</span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Products — limited to 8 on homepage */}
      <section className="prsec" id="productos">
        <div className="con">
          <div className="sh rv">
            <div className="stag">Catálogo completo</div>
            <h2 className="sti2">TODOS LOS <span className="hl">PRODUCTOS</span></h2>
          </div>
          <div className="pfb">
            <div className="fps">
              <button className={`fp${filter === 'todos' ? ' a' : ''}`} onClick={() => setFilter('todos')}>
                Todos
              </button>
              {categorias.map(cat => (
                <button
                  key={cat.id}
                  className={`fp${filter === cat.slug ? ' a' : ''}`}
                  onClick={() => setFilter(cat.slug)}
                >
                  {cat.nombre}
                </button>
              ))}
            </div>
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
            {!displayedProducts.length ? (
              <div className="np">No se encontraron productos en esta categoría.</div>
            ) : (
              displayedProducts.map(p => {
                const slug = p.categoria?.slug ?? ''
                const hasOffer = p.precio_oferta !== null
                const cardImg = p.imagen_url
                const totalStock = (p.variantes?.length ?? 0) > 0
                  ? (p.variantes?.reduce((s, v) => s + v.stock, 0) ?? 0)
                  : p.stock
                const sinStock = totalStock === 0
                return (
                  <div key={p.id} className="pc" onClick={() => router.push(`/productos/${p.id}`)}>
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
                    <div className="pnf">
                      <div className="pcat">{CAT_LABELS[slug] ?? p.categoria?.nombre ?? ''}</div>
                      {p.marca && <div className="pmarca">{p.marca.nombre}</div>}
                      <div className="pname">{p.nombre}</div>
                      <div className="pdesc">{p.descripcion}</div>
                      <div className="pfoot">
                        <span className="pprice">
                          {formatPrice(p.precio_oferta ?? p.precio)}
                        </span>
                        <button
                          className="badd"
                          disabled={sinStock}
                          onClick={e => { e.stopPropagation(); router.push(`/productos/${p.id}`) }}
                        >
                          {sinStock ? 'Sin stock' : <><i className="fa-solid fa-plus" />AGREGAR</>}
                        </button>
                      </div>
                    </div>
                  </div>
                )
              })
            )}
          </div>
          <div className="ver-todos-wrap">
            <Link href="/productos" className="ver-todos-btn">
              <i className="fa-solid fa-table-cells" />
              VER TODOS LOS PRODUCTOS
              <i className="fa-solid fa-arrow-right" />
            </Link>
          </div>
        </div>
      </section>

      {/* Promo */}
      <section className="pbsec">
        <div className="con pbi">
          <div className="rv">
            <div className="stag">Oferta especial</div>
            <h2 className="pbtit">¡COMBOS<br /><span className="y">IMBATIBLES</span><br />TE ESPERAN!</h2>
            <p className="pbsub">Armamos los mejores combos para que maximices resultados y ahorres más. Proteína + Creatina a precios únicos.</p>
            <button className="bp1" onClick={() => { setFilter('combos'); scrollTo('productos') }}>
              <i className="fa-solid fa-tags" />VER COMBOS
            </button>
          </div>
          <div className="pbcs rv d2">
            <div className="pbc"><div className="pbci">🥛</div><div><div className="pbct">Combo One Fit I</div><div className="pbcd">Proteína 1kg + Creatina 200gr — $43.000</div></div></div>
            <div className="pbc"><div className="pbci">⚡</div><div><div className="pbct">Promo Proteínas</div><div className="pbcd">2x Whey Protein Star 1kg — $38.500 c/u</div></div></div>
            <div className="pbc"><div className="pbci">🔥</div><div><div className="pbct">¡Más combos!</div><div className="pbcd">Consultá por combos personalizados en el local</div></div></div>
          </div>
        </div>
      </section>

      {/* Nosotros */}
      <section className="nsec" id="nosotros">
        <div className="wm wm-nosotros"><img src="/logoPNG.png" alt="" aria-hidden="true" /></div>
        <div className="con ni2">
          <div className="rv pos-rel">
            <div className="nvc">
              <div className="logo-wrap logo-wrap-lg">
                <Image src="/logo.jpeg" alt="Suplementos Sanvi" width={72} height={72} />
              </div>
              <h3 className="nct">EL PRIMERO<br />EN SAN<br />VICENTE</h3>
              <p className="ncp">El primer local de suplementos deportivos en San Vicente, Buenos Aires. Nacimos para darle a nuestra ciudad acceso a la nutrición deportiva de calidad.</p>
              <div className="nstg">
                <div className="nst"><div className="nstnum" data-count="958">0</div><div className="nstl">Seguidores</div></div>
                <div className="nst"><div className="nstnum">+200</div><div className="nstl">Clientes</div></div>
                <div className="nst"><div className="nstnum">#1</div><div className="nstl">En la ciudad</div></div>
                <div className="nst"><div className="nstnum">24hs</div><div className="nstl">Respuesta</div></div>
              </div>
            </div>
            <div className="nac"><span className="nai">📍</span><span className="nat">LOCAL 5 · SAN VICENTE</span></div>
          </div>
          <div className="ntxt rv d2">
            <div className="stag">Quiénes somos</div>
            <h2 className="sti2">CALIDAD Y<br /><span className="hl">PASIÓN</span><br />POR EL DEPORTE</h2>
            <p className="nbody">Somos <strong className="text-accent">Suplementos Sanvi</strong>, el primer local especializado en nutrición deportiva de San Vicente. Nacimos con el objetivo de poner al alcance de todos los suplementos de calidad.</p>
            <p className="nbody">Asesoramiento personalizado, los mejores precios del mercado y envíos a todo el país. Tu progreso es nuestra razón de ser.</p>
            <div className="nvals">
              <div className="nval"><i className="fa-solid fa-medal" /><span className="nvalt">Productos 100% originales y certificados</span></div>
              <div className="nval"><i className="fa-solid fa-comments" /><span className="nvalt">Asesoramiento gratuito y personalizado</span></div>
              <div className="nval"><i className="fa-solid fa-truck-fast" /><span className="nvalt">Envíos rápidos a todo el país</span></div>
              <div className="nval"><i className="fa-solid fa-tag" /><span className="nvalt">Los mejores precios del mercado</span></div>
            </div>
          </div>
        </div>
      </section>

      {/* Envíos */}
      <section className="esec" id="envios">
        <div className="wm wm-e1"><img src="/logoPNG.png" alt="" aria-hidden="true" /></div>
        <div className="wm wm-e2"><img src="/logoPNG.png" alt="" aria-hidden="true" /></div>
        <div className="wm wm-e3"><img src="/logoPNG.png" alt="" aria-hidden="true" /></div>
        <div className="wm wm-e4"><img src="/logoPNG.png" alt="" aria-hidden="true" /></div>
        <div className="con ei">
          <div className="rv">
            <h2 className="etit">ENVÍOS A<br />TODO EL<br />PAÍS 🚀</h2>
            <p className="esub">Llevamos tus suplementos a cualquier punto del país</p>
            <div className="eig">
              <div className="eic"><div className="eii">📦</div><div className="eit">OCA / Correo</div><div className="eid">Enviamos por OCA y Correo Argentino a todo el país</div></div>
              <div className="eic"><div className="eii">🏍️</div><div className="eit">Retiro en local</div><div className="eid">Lun a Sáb en Av. 25 de Mayo 78, Local 5</div></div>
              <div className="eic"><div className="eii">💬</div><div className="eit">Coordiná envío</div><div className="eid">Contactanos por WhatsApp o Instagram</div></div>
              <div className="eic"><div className="eii">🛡️</div><div className="eit">Paquete seguro</div><div className="eid">Todos los pedidos embalados con cuidado</div></div>
            </div>
          </div>
          <div className="ev rv d2"><div className="ebi">🚀</div></div>
        </div>
      </section>

      {/* Contacto */}
      <section className="ctsec" id="contacto">
        <div className="con cti">
          <div className="rv">
            <div className="stag">Contacto</div>
            <h2 className="sti2 sti2-contact">ENCONTRÁ<br /><span className="hl">NUESTRO</span><br />LOCAL</h2>
            <div className="ctcds">
              <a href="https://maps.google.com/?q=Av.+25+de+Mayo+78+San+Vicente+Buenos+Aires" target="_blank" rel="noopener noreferrer" className="ctcd">
                <div className="ctcdi"><i className="fa-solid fa-location-dot" /></div>
                <div><div className="ctcdl">Dirección</div><div className="ctcdv">Av. 25 de Mayo 78, Local 5</div></div>
              </a>
              <a href="https://wa.me/5491144078728?text=Hola!%20Quiero%20consultar%20sobre%20sus%20productos" target="_blank" rel="noopener noreferrer" className="ctcd">
                <div className="ctcdi"><i className="fa-brands fa-whatsapp" /></div>
                <div><div className="ctcdl">WhatsApp</div><div className="ctcdv">Consultá por aquí</div></div>
              </a>
              <a href="https://www.instagram.com/suplementos.sanvi" target="_blank" rel="noopener noreferrer" className="ctcd">
                <div className="ctcdi"><i className="fa-brands fa-instagram" /></div>
                <div><div className="ctcdl">Instagram</div><div className="ctcdv">@suplementos.sanvi</div></div>
              </a>
            </div>
            <div className="horg">
              <div className="hor"><div className="hord">Lun – Sáb (mañana)</div><div className="hort">09:00 – 13:00</div></div>
              <div className="hor"><div className="hord">Lun – Sáb (tarde)</div><div className="hort">16:30 – 21:00</div></div>
              <div className="hor"><div className="hord">Domingo</div><div className="hort hort-closed">Cerrado</div></div>
              <div className="hor"><div className="hord">Envíos online</div><div className="hort">Todos los días</div></div>
            </div>
          </div>
          <div className="rv d2">
            <div className="mp">
              <div className="mpi">
                <div className="mpp">📍</div>
                <div className="mpa">AV. 25 DE MAYO 78</div>
                <div className="mpc">Local 5 · San Vicente · Buenos Aires</div>
                <a href="https://maps.google.com/?q=Av.+25+de+Mayo+78+San+Vicente+Buenos+Aires" target="_blank" rel="noopener noreferrer" className="bmaps">
                  <i className="fa-solid fa-map-location-dot" />ABRIR EN MAPS
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Instagram */}
      <section className="igsec">
        <div className="con">
          <div className="stag stag-ig">Instagram</div>
          <h2 className="sti2">SEGUINOS EN <span className="hl">INSTAGRAM</span></h2>
          <a href="https://www.instagram.com/suplementos.sanvi" target="_blank" rel="noopener noreferrer" className="igh">
            <i className="fa-brands fa-instagram" />@suplementos.sanvi
          </a>
          <div className="igg">
            <div className="instagram-widget-container">
              <behold-widget feed-id="W1xJ3CTs25p5orKfyCPL" columns="5"></behold-widget>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer>
        <div className="wm wm-footer"><img src="/logoPNG.png" alt="" aria-hidden="true" /></div>
        <div className="con">
          <div className="fi">
            <div>
              <a href="#home" className="fl" onClick={e => { e.preventDefault(); scrollTo('home') }}>
                <div className="logo-wrap">
                  <Image src="/logo.jpeg" alt="Suplementos Sanvi" width={36} height={36} />
                </div>
                <span className="flt">SUPLEMENTOS <span>SANVI</span></span>
              </a>
              <p className="ftag">El primer local de suplementos deportivos en San Vicente. Calidad, asesoramiento y los mejores precios.</p>
              <div className="fsoc">
                <a href="https://www.instagram.com/suplementos.sanvi" className="fsl" target="_blank" rel="noopener noreferrer"><i className="fa-brands fa-instagram" /></a>
                <a href="https://wa.me/5491144078728" className="fsl" target="_blank" rel="noopener noreferrer"><i className="fa-brands fa-whatsapp" /></a>
                <a href="https://www.tiktok.com/@suplementos.sanvi" className="fsl" target="_blank" rel="noopener noreferrer"><i className="fa-brands fa-tiktok" /></a>
              </div>
            </div>
            <div>
              <div className="fct">Productos</div>
              <ul className="fls">
                {categorias.map(cat => (
                  <li key={cat.id}>
                    <a href="#productos" onClick={e => { e.preventDefault(); setFilter(cat.slug); scrollTo('productos') }}>
                      {cat.nombre}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <div className="fct">Información</div>
              <ul className="fls">
                <li><a href="#nosotros" onClick={e => { e.preventDefault(); scrollTo('nosotros') }}>Quiénes somos</a></li>
                <li><a href="#envios" onClick={e => { e.preventDefault(); scrollTo('envios') }}>Envíos</a></li>
                <li><a href="#contacto" onClick={e => { e.preventDefault(); scrollTo('contacto') }}>Contacto</a></li>
                <li><a href="#contacto" onClick={e => { e.preventDefault(); scrollTo('contacto') }}>Horarios</a></li>
              </ul>
            </div>
            <div>
              <div className="fct">Local</div>
              <ul className="fls">
                <li><a href="#">Av. 25 de Mayo 78</a></li>
                <li><a href="#">Local 5</a></li>
                <li><a href="#">San Vicente, BA</a></li>
                <li><a href="#">Lun–Sáb: 9–13 / 16:30–21</a></li>
              </ul>
            </div>
          </div>
          <div className="fb">
            <p className="fcp">© 2026 <span>Suplementos Sanvi</span>. Todos los derechos reservados.</p>
            <p className="fcp">San Vicente, Buenos Aires 🇦🇷</p>
          </div>
        </div>
      </footer>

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
