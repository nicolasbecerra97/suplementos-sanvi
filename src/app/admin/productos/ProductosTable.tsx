'use client'

import { useState } from 'react'
import Link from 'next/link'
import { formatPrice } from '@/lib/catalog'

type Variante = { sabor: string; stock: number }

type ProductoRow = {
  id: string
  nombre: string
  descripcion: string | null
  precio: number
  precio_oferta: number | null
  stock: number
  activo: boolean
  imagen_url: string | null
  orden?: number
  categoria?: { nombre: string; slug: string } | null
  variantes?: Variante[]
}

function calcStock(p: ProductoRow): { total: number; porVariante: Variante[] } {
  const vars = (p.variantes ?? []).filter(v => v.stock != null)
  if (vars.length === 0) return { total: p.stock, porVariante: [] }
  return { total: vars.reduce((s, v) => s + v.stock, 0), porVariante: vars }
}

function stockBadgeClass(total: number) {
  if (total === 0) return 'adm-badge-red'
  if (total < 3) return 'adm-badge-yellow'
  return 'adm-badge-green'
}

export default function ProductosTable({ productos }: { productos: ProductoRow[] }) {
  const [search, setSearch] = useState('')
  const [expandedStock, setExpandedStock] = useState<string | null>(null)

  const filtered = productos.filter(p =>
    p.nombre.toLowerCase().includes(search.toLowerCase()) ||
    p.categoria?.nombre?.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <>
      <div className="adm-section-head">
        <div className="adm-section-title">
          {filtered.length} producto{filtered.length !== 1 ? 's' : ''}
        </div>
        <div className="adm-search">
          <i className="fa-solid fa-magnifying-glass adm-search-icon" />
          <input
            type="text"
            placeholder="Buscar por nombre o categoría..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            autoComplete="off"
          />
        </div>
      </div>

      <div className="adm-table-wrap">
        <table className="adm-table">
          <thead>
            <tr>
              <th style={{ width: 48 }}></th>
              <th>Nombre</th>
              <th>Marca</th>
              <th>Categoría</th>
              <th>Precio</th>
              <th>Stock</th>
              <th>Orden</th>
              <th>Estado</th>
              <th style={{ width: 90 }}></th>
            </tr>
          </thead>
          <tbody>
            {!filtered.length ? (
              <tr>
                <td colSpan={8}>
                  <div className="adm-empty">No se encontraron productos.</div>
                </td>
              </tr>
            ) : (
              filtered.map(p => {
                const { total, porVariante } = calcStock(p)
                const isExpanded = expandedStock === p.id
                const hasVariantes = porVariante.length > 0

                return (
                  <tr key={p.id}>
                    {/* Imagen */}
                    <td>
                      {p.imagen_url ? (
                        <img src={p.imagen_url} alt={p.nombre} className="adm-table-img" />
                      ) : (
                        <div className="adm-table-img">💊</div>
                      )}
                    </td>

                    {/* Nombre */}
                    <td>
                      <div className="adm-table-name">{p.nombre}</div>
                      {p.descripcion && (
                        <div className="adm-table-sub" style={{ maxWidth: 260, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {p.descripcion}
                        </div>
                      )}
                    </td>

                    {/* Marca */}
                    <td style={{ color: 'var(--tm)', fontFamily: 'var(--fb)', fontSize: '.82rem' }}>
                      {(p as any).marca?.nombre ?? <span style={{ opacity: .35 }}>—</span>}
                    </td>

                    {/* Categoría */}
                    <td>
                      <span className="adm-badge adm-badge-gray">
                        {p.categoria?.nombre ?? '—'}
                      </span>
                    </td>

                    {/* Precio */}
                    <td>
                      <div className="adm-table-price">
                        {formatPrice(p.precio_oferta ?? p.precio)}
                      </div>
                      {p.precio_oferta && (
                        <div className="adm-table-sub" style={{ textDecoration: 'line-through' }}>
                          {formatPrice(p.precio)}
                        </div>
                      )}
                    </td>

                    {/* Stock */}
                    <td>
                      <div style={{ display: 'inline-flex', flexDirection: 'column', gap: '.35rem', alignItems: 'flex-start' }}>
                        {/* Badge — clickeable si tiene variantes */}
                        <button
                          style={{
                            background: 'none',
                            border: 'none',
                            padding: 0,
                            cursor: hasVariantes ? 'pointer' : 'default',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '.3rem',
                          }}
                          onClick={() => hasVariantes && setExpandedStock(isExpanded ? null : p.id)}
                          title={hasVariantes ? 'Ver detalle por variante' : undefined}
                        >
                          <span className={`adm-badge ${stockBadgeClass(total)}`}>
                            {total}
                          </span>
                          {hasVariantes && (
                            <i
                              className={`fa-solid fa-chevron-${isExpanded ? 'up' : 'down'}`}
                              style={{ fontSize: '.6rem', color: 'var(--tm)', transition: 'transform .15s' }}
                            />
                          )}
                        </button>

                        {/* Detalle expandido */}
                        {isExpanded && (
                          <div style={{
                            fontFamily: 'var(--fb)',
                            fontSize: '.72rem',
                            color: 'var(--tm)',
                            lineHeight: 1.6,
                            borderLeft: '2px solid var(--b3)',
                            paddingLeft: '.5rem',
                            marginTop: '.1rem',
                          }}>
                            <div style={{ color: 'var(--tw)', fontWeight: 600, marginBottom: '.15rem' }}>
                              Total: {total}
                            </div>
                            {porVariante.map((v, i) => {
                              const isLast = i === porVariante.length - 1
                              return (
                                <div key={i} style={{ display: 'flex', gap: '.35rem', color: v.stock === 0 ? '#f87171' : v.stock < 3 ? 'var(--y)' : 'var(--tm)' }}>
                                  <span style={{ fontFamily: 'monospace', opacity: .5 }}>
                                    {isLast ? '└' : '├'}
                                  </span>
                                  <span>{v.sabor}: <strong style={{ color: 'var(--tw)' }}>{v.stock}</strong></span>
                                </div>
                              )
                            })}
                          </div>
                        )}
                      </div>
                    </td>

                    {/* Orden */}
                    <td style={{ color: 'var(--tm)', fontFamily: 'var(--fb)', fontSize: '.82rem' }}>
                      {p.orden ?? '—'}
                    </td>

                    {/* Estado */}
                    <td>
                      <span className={`adm-badge ${p.activo ? 'adm-badge-green' : 'adm-badge-gray'}`}>
                        {p.activo ? 'Activo' : 'Inactivo'}
                      </span>
                    </td>

                    {/* Editar */}
                    <td>
                      <Link
                        href={`/admin/productos/${p.id}`}
                        className="adm-btn adm-btn-secondary adm-btn-sm"
                      >
                        <i className="fa-solid fa-pen" />Editar
                      </Link>
                    </td>
                  </tr>
                )
              })
            )}
          </tbody>
        </table>
      </div>
    </>
  )
}
